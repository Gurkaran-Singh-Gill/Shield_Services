import { ShieldError } from './shield-error';

export type ProtectionErrorCode = 'RATE_LIMIT_EXCEEDED';

export class ProtectionError extends ShieldError {
  readonly code: ProtectionErrorCode;
  readonly retryAfterMs?: number | undefined;
  readonly limit?: number | undefined;
  readonly remaining?: number | undefined;
  readonly resetAt?: number | undefined;

  constructor(code: ProtectionErrorCode, message: string, context?: Record<string, unknown> | undefined) {
    super(message, context);
    this.code = code;
    this.retryAfterMs = context?.['retryAfterMs'] as number | undefined;
    this.limit = context?.['limit'] as number | undefined;
    this.remaining = context?.['remaining'] as number | undefined;
    this.resetAt = context?.['resetAt'] as number | undefined;
  }
}
