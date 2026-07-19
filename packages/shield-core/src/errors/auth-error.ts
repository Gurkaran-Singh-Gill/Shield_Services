import { ShieldError } from './shield-error';

export type AuthErrorCode =
  | 'TOKEN_EXPIRED'
  | 'TOKEN_INVALID'
  | 'TOKEN_MISSING'
  | 'TOKEN_REVOKED'
  | 'TOKEN_GENERATION_FAILED'
  | 'CREDENTIAL_INVALID'
  | 'REFRESH_TOKEN_REUSE_DETECTED';

export class AuthError extends ShieldError {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode, message: string, context?: Record<string, unknown>) {
    super(message, context);
    this.code = code;
  }
}
