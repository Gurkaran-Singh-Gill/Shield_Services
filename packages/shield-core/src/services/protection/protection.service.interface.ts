import type { RateLimitContext } from '../../types/common';

export interface CheckRateLimitInput { context: RateLimitContext }

export interface IProtectionService {
  /**
   * @warning V1: in-memory only. Not suitable for multi-instance deployments.
   */
  checkRateLimit(input: CheckRateLimitInput): void;
  getSecurityHeaders(): Record<string, string>;
}
