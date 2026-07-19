import { ShieldError } from './shield-error';

export type AuditErrorCode = 'RECORD_FAILED';

/** Internal only. Never surfaced to consumers. (D27) */
export class AuditError extends ShieldError {
  readonly code: AuditErrorCode;

  constructor(code: AuditErrorCode, message: string, context?: Record<string, unknown>) {
    super(message, context);
    this.code = code;
  }
}
