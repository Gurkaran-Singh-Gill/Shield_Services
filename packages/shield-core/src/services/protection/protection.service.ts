import type { IProtectionService, CheckRateLimitInput } from './protection.service.interface';
import type { IAuditService } from '../audit/audit.service.interface';
import type { IClockProvider } from '../../providers/interfaces/clock-provider.interface';
import type { IRateLimitStore, RateLimitResult, TokenBucketConfig } from '../../providers/interfaces/rate-limit-store.interface';
import type { ShieldProtectionConfig } from '../../config/types';
import { InMemoryRateLimitStore } from '../../providers/defaults/in-memory-rate-limit-store';
import { ProtectionError } from '../../errors/protection-error';

export class ProtectionService implements IProtectionService {
  private readonly store: IRateLimitStore;

  constructor(
    private readonly config: ShieldProtectionConfig,
    private readonly clock: IClockProvider,
    private readonly audit: IAuditService,
    rateLimitStore?: IRateLimitStore | undefined,
  ) {
    this.store = rateLimitStore ?? new InMemoryRateLimitStore(this.clock);
  }

  async checkRateLimit(input: CheckRateLimitInput): Promise<RateLimitResult> {
    const { principalId } = input.context;

    // Check bypass list
    if (principalId && this.config.rateLimit.bypassPrincipalIds?.includes(principalId)) {
      return {
        allowed: true,
        limit: Infinity,
        remaining: Infinity,
        resetAt: this.clock.now().getTime(),
      };
    }

    const key = this.resolveKey(input.context);
    const bucketConfig = this.resolveBucketConfig(input.context.endpoint);

    const result = await this.store.consume(key, bucketConfig);

    if (!result.allowed) {
      const retryAfterMs = result.retryAfterMs ?? 1000;
      this.audit.record({
        event: {
          type: 'protection.rate_limit.exceeded',
          success: false,
          timestamp: this.clock.now(),
          context: { key, retryAfterMs, endpoint: input.context.endpoint },
        },
      });
      throw new ProtectionError(
        'RATE_LIMIT_EXCEEDED',
        `Too many requests. Retry in ${Math.ceil(retryAfterMs / 1000)}s.`,
        { retryAfterMs, limit: result.limit, remaining: result.remaining, resetAt: result.resetAt },
      );
    }

    return result;
  }

  getSecurityHeaders(): Record<string, string> {
    return {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Content-Security-Policy': "default-src 'self'",
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    };
  }

  private resolveKey(context: CheckRateLimitInput['context']): string {
    const { keyStrategy, keyExtractor, includeEndpoint } = this.config.rateLimit;
    let baseKey: string;

    if (keyStrategy === 'custom' && keyExtractor) {
      baseKey = keyExtractor(context);
    } else if (keyStrategy === 'principalId' && context.principalId) {
      baseKey = `user:${context.principalId}`;
    } else {
      baseKey = `ip:${context.ip ?? 'unknown'}`;
    }

    if (includeEndpoint && context.endpoint) {
      return `${baseKey}:${context.endpoint}`;
    }

    return baseKey;
  }

  private resolveBucketConfig(endpoint?: string): TokenBucketConfig {
    const { rateLimit } = this.config;

    if (endpoint && rateLimit.tiers?.[endpoint]) {
      const tier = rateLimit.tiers[endpoint]!;
      const bucketSize = tier.bucketSize ?? tier.maxRequests ?? rateLimit.maxRequests;
      const windowMs = tier.windowMs ?? rateLimit.windowMs;
      const refillRate = tier.refillRate ?? rateLimit.refillRate ?? (bucketSize / (windowMs / 1000));
      return { bucketSize, refillRate, windowMs };
    }

    const bucketSize = rateLimit.bucketSize ?? rateLimit.maxRequests;
    const windowMs = rateLimit.windowMs;
    const refillRate = rateLimit.refillRate ?? (bucketSize / (windowMs / 1000));

    return { bucketSize, refillRate, windowMs };
  }
}
