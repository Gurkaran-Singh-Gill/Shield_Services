export interface TokenBucketConfig {
  /** Maximum tokens the bucket can hold (burst capacity) */
  bucketSize: number;
  /** Tokens added per second */
  refillRate: number;
  /** Optional window duration in milliseconds */
  windowMs?: number | undefined;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  /** Reset timestamp in UTC epoch milliseconds */
  resetAt: number;
  /** Retry delay in milliseconds when allowed is false */
  retryAfterMs?: number | undefined;
}

export interface IRateLimitStore {
  /**
   * Attempt to consume one token for the given key.
   */
  consume(key: string, config: TokenBucketConfig): Promise<RateLimitResult>;

  /**
   * Reset the bucket for a specific key.
   */
  reset(key: string): Promise<void>;

  /**
   * Optional cleanup of background timers or connections.
   */
  dispose?(): Promise<void> | void;
}
