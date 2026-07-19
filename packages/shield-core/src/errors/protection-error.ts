import { ShieldError } from './shield-error';

export type ProtectionErrorCode = 'RATE_LIMIT_EXCEEDED';

export class ProtectionError extends ShieldError {
  readonly code: ProtectionErrorCode;
  readonly retryAfterMs?: number | undefined;

  constructor(code: ProtectionErrorCode, message: string, context?: Record<string, unknown> | undefined) {
    super(message, context);
    this.code = code;
    this.retryAfterMs = context?.['retryAfterMs'] as number | undefined;
  }
}
