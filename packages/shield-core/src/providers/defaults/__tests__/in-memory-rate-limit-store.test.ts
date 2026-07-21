import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { InMemoryRateLimitStore } from '../in-memory-rate-limit-store';
import type { IClockProvider } from '../../interfaces/clock-provider.interface';

describe('InMemoryRateLimitStore', () => {
  let store: InMemoryRateLimitStore;
  let mockClockTime = 10000;

  const mockClock: IClockProvider = {
    now: () => new Date(mockClockTime),
    skewToleranceSeconds: () => 30,
  };

  beforeEach(() => {
    mockClockTime = 10000;
    store = new InMemoryRateLimitStore(mockClock, 0); // 0 cleanup interval disables timer in test
  });

  afterEach(() => {
    store.dispose();
  });

  it('allows consumption up to bucket capacity', async () => {
    const config = { bucketSize: 3, refillRate: 1, windowMs: 1000 };

    const r1 = await store.consume('user:1', config);
    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(2);

    const r2 = await store.consume('user:1', config);
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(1);

    const r3 = await store.consume('user:1', config);
    expect(r3.allowed).toBe(true);
    expect(r3.remaining).toBe(0);

    const r4 = await store.consume('user:1', config);
    expect(r4.allowed).toBe(false);
    expect(r4.remaining).toBe(0);
    expect(r4.retryAfterMs).toBeGreaterThan(0);
  });

  it('refills tokens over time', async () => {
    const config = { bucketSize: 2, refillRate: 1, windowMs: 1000 }; // 1 token per sec

    await store.consume('user:2', config); // remaining 1
    await store.consume('user:2', config); // remaining 0

    const rBlocked = await store.consume('user:2', config);
    expect(rBlocked.allowed).toBe(false);

    // Advance 1.5 seconds (should refill 1 token)
    mockClockTime += 1500;

    const rRefilled = await store.consume('user:2', config);
    expect(rRefilled.allowed).toBe(true);
  });

  it('resets key rate limit state', async () => {
    const config = { bucketSize: 1, refillRate: 1, windowMs: 1000 };
    await store.consume('key:1', config);

    const r1 = await store.consume('key:1', config);
    expect(r1.allowed).toBe(false);

    await store.reset('key:1');

    const r2 = await store.consume('key:1', config);
    expect(r2.allowed).toBe(true);
  });
});
