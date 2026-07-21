import type { IRateLimitStore, TokenBucketConfig, RateLimitResult } from '../interfaces/rate-limit-store.interface';
import type { IClockProvider } from '../interfaces/clock-provider.interface';

interface BucketState {
  tokens: number;
  lastRefill: number;
}

export class InMemoryRateLimitStore implements IRateLimitStore {
  private readonly store = new Map<string, BucketState>();
  private readonly cleanupTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly clock?: IClockProvider | undefined,
    cleanupIntervalMs = 60_000,
  ) {
    if (cleanupIntervalMs > 0 && typeof setInterval !== 'undefined') {
      this.cleanupTimer = setInterval(() => this.cleanup(), cleanupIntervalMs);
      if (this.cleanupTimer.unref) {
        this.cleanupTimer.unref();
      }
    }
  }

  async consume(key: string, config: TokenBucketConfig): Promise<RateLimitResult> {
    const now = this.getCurrentTime();
    const bucketSize = config.bucketSize ?? 10;
    const refillRate = config.refillRate ?? (config.windowMs ? (bucketSize / (config.windowMs / 1000)) : 1);

    let state = this.store.get(key);

    if (!state) {
      state = { tokens: bucketSize, lastRefill: now };
    } else {
      // Calculate token refill
      const elapsedMs = Math.max(0, now - state.lastRefill);
      const tokensToAdd = (elapsedMs / 1000) * refillRate;
      state.tokens = Math.min(bucketSize, state.tokens + tokensToAdd);
      state.lastRefill = now;
    }

    if (state.tokens >= 1) {
      state.tokens -= 1;
      this.store.set(key, state);

      const remaining = Math.floor(state.tokens);
      const timeToFullMs = refillRate > 0 ? ((bucketSize - state.tokens) / refillRate) * 1000 : 0;
      const resetAt = Math.ceil(now + timeToFullMs);

      return {
        allowed: true,
        limit: bucketSize,
        remaining,
        resetAt,
      };
    } else {
      this.store.set(key, state);

      const tokensNeeded = 1 - state.tokens;
      const retryAfterMs = refillRate > 0 ? Math.ceil((tokensNeeded / refillRate) * 1000) : 1000;
      const timeToFullMs = refillRate > 0 ? ((bucketSize - state.tokens) / refillRate) * 1000 : 0;
      const resetAt = Math.ceil(now + timeToFullMs);

      return {
        allowed: false,
        limit: bucketSize,
        remaining: 0,
        resetAt,
        retryAfterMs,
      };
    }
  }

  async reset(key: string): Promise<void> {
    this.store.delete(key);
  }

  dispose(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
    }
    this.store.clear();
  }

  private getCurrentTime(): number {
    return this.clock ? this.clock.now().getTime() : Date.now();
  }

  private cleanup(): void {
    const now = this.getCurrentTime();
    for (const [key, state] of this.store.entries()) {
      // Evict entries older than 5 minutes that have fully refilled
      if (now - state.lastRefill > 300_000) {
        this.store.delete(key);
      }
    }
  }
}
