import { ShieldError } from './shield-error';

export type CryptoErrorCode =
  | 'ENCRYPTION_FAILED'
  | 'DECRYPTION_FAILED'
  | 'KEY_INVALID'
  | 'KEY_MISSING';

export class CryptoError extends ShieldError {
  readonly code: CryptoErrorCode;

  constructor(code: CryptoErrorCode, message: string, context?: Record<string, unknown>) {
    super(message, context);
    this.code = code;
  }
}
