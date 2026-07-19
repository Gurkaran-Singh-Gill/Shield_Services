export type LogContext = Record<string, unknown>;

export interface RateLimitContext {
  ip?: string | undefined;
  principalId?: string | undefined;
  endpoint?: string | undefined;
}
