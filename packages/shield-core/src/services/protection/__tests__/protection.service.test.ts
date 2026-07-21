import { describe, it, expect, beforeEach } from 'vitest';
import { ProtectionService } from '../protection.service';
import type { IClockProvider } from '../../../providers/interfaces/clock-provider.interface';
import type { IAuditService } from '../../audit/audit.service.interface';
import type { ShieldProtectionConfig } from '../../../config/types';
import { ProtectionError } from '../../../errors/protection-error';

describe('ProtectionService', () => {
  let mockClockTime = 1000;
  const recordedAudits: unknown[] = [];

  const mockClock: IClockProvider = {
    now: () => new Date(mockClockTime),
    skewToleranceSeconds: () => 30,
  };

  const mockAudit: IAuditService = {
    record: (input) => {
      recordedAudits.push(input);
    },
  };

  const defaultConfig: ShieldProtectionConfig = {
    rateLimit: {
      windowMs: 1000,
      maxRequests: 2,
      keyStrategy: 'ip',
    },
  };

  beforeEach(() => {
    mockClockTime = 1000;
    recordedAudits.length = 0;
  });

  it('allows requests within limit', async () => {
    const service = new ProtectionService(defaultConfig, mockClock, mockAudit);

    const r1 = await service.checkRateLimit({ context: { ip: '127.0.0.1' } });
    expect(r1.allowed).toBe(true);

    const r2 = await service.checkRateLimit({ context: { ip: '127.0.0.1' } });
    expect(r2.allowed).toBe(true);
  });

  it('throws ProtectionError and audits when limit exceeded', async () => {
    const service = new ProtectionService(defaultConfig, mockClock, mockAudit);

    await service.checkRateLimit({ context: { ip: '10.0.0.1' } });
    await service.checkRateLimit({ context: { ip: '10.0.0.1' } });

    await expect(
      service.checkRateLimit({ context: { ip: '10.0.0.1' } }),
    ).rejects.toThrow(ProtectionError);

    expect(recordedAudits.length).toBe(1);
  });

  it('bypasses rate limiting for configured principal IDs', async () => {
    const config: ShieldProtectionConfig = {
      rateLimit: {
        windowMs: 1000,
        maxRequests: 1,
        keyStrategy: 'principalId',
        bypassPrincipalIds: ['admin-123'],
      },
    };

    const service = new ProtectionService(config, mockClock, mockAudit);

    const r1 = await service.checkRateLimit({ context: { principalId: 'admin-123' } });
    expect(r1.allowed).toBe(true);
    expect(r1.limit).toBe(Infinity);

    const r2 = await service.checkRateLimit({ context: { principalId: 'admin-123' } });
    expect(r2.allowed).toBe(true);
  });

  it('supports endpoint-specific rate limit tiers', async () => {
    const config: ShieldProtectionConfig = {
      rateLimit: {
        windowMs: 1000,
        maxRequests: 10,
        keyStrategy: 'ip',
        tiers: {
          '/strict': { maxRequests: 1, windowMs: 1000 },
        },
      },
    };

    const service = new ProtectionService(config, mockClock, mockAudit);

    await service.checkRateLimit({ context: { ip: '1.2.3.4', endpoint: '/strict' } });

    await expect(
      service.checkRateLimit({ context: { ip: '1.2.3.4', endpoint: '/strict' } }),
    ).rejects.toThrow(ProtectionError);
  });
});
