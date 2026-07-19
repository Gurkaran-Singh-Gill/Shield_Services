import { ShieldError } from './shield-error';

export type AuthorizationErrorCode = 'INSUFFICIENT_ROLE' | 'PRINCIPAL_MISSING';

export class AuthorizationError extends ShieldError {
  readonly code: AuthorizationErrorCode;

  constructor(code: AuthorizationErrorCode, message: string, context?: Record<string, unknown>) {
    super(message, context);
    this.code = code;
  }
}
