import type { IProtectionService, CheckRateLimitInput } from './protection.service.interface';
import type { IAuditService } from '../audit/audit.service.interface';
import type { IClockProvider } from '../../providers/interfaces/clock-provider.interface';
import type { ShieldProtectionConfig } from '../../config/types';
import { ProtectionError } from '../../errors/protection-error';

interface RateLimitEntry { count: number; resetAt: number }

export class ProtectionService implements IProtectionService {
  private readonly store = new Map<string, RateLimitEntry>();

  constructor(
    private readonly config: ShieldProtectionConfig,
    private readonly clock: IClockProvider,
    private readonly audit: IAuditService,
  ) {}

  checkRateLimit(input: CheckRateLimitInput): void {
    const key = this.resolveKey(input.context);
    const now = this.clock.now().getTime();
    const entry = this.store.get(key);

    if (!entry || now > entry.resetAt) {
      this.store.set(key, { count: 1, resetAt: now + this.config.rateLimit.windowMs });
      return;
    }

    entry.count++;
    if (entry.count > this.config.rateLimit.maxRequests) {
      const retryAfterMs = entry.resetAt - now;
      this.audit.record({ event: { type: 'protection.rate_limit.exceeded', success: false, timestamp: this.clock.now(), context: { key, retryAfterMs } } });
      throw new ProtectionError('RATE_LIMIT_EXCEEDED', `Too many requests. Retry in ${Math.ceil(retryAfterMs / 1000)}s.`, { retryAfterMs });
    }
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
    const { keyStrategy, keyExtractor } = this.config.rateLimit;
    if (keyStrategy === 'custom' && keyExtractor) return keyExtractor(context);
    if (keyStrategy === 'principalId' && context.principalId) return `user:${context.principalId}`;
    return `ip:${context.ip ?? 'unknown'}`;
  }
}
