import type { RateLimitContext } from '../../types/common';
import type { RateLimitResult } from '../../providers/interfaces/rate-limit-store.interface';

export interface CheckRateLimitInput { context: RateLimitContext }

export interface IProtectionService {
  /**
   * Check if a request exceeds rate limiting thresholds.
   * Returns rate limit state or throws ProtectionError if exceeded.
   */
  checkRateLimit(input: CheckRateLimitInput): Promise<RateLimitResult>;
  getSecurityHeaders(): Record<string, string>;
}
