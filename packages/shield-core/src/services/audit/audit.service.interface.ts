export type AuditEventType =
  | 'auth.password.hashed'
  | 'auth.password.verified'
  | 'auth.token.created'
  | 'auth.token.verified'
  | 'auth.token.refreshed'
  | 'auth.token.revoked'
  | 'auth.token.revoke_all'
  | 'access.role.granted'
  | 'access.role.denied'
  | 'crypto.encrypted'
  | 'crypto.decrypted'
  | 'validation.failed'
  | 'protection.rate_limit.exceeded';

export interface AuditEvent {
  type: AuditEventType;
  success: boolean;
  principalId?: string;
  timestamp: Date;
  context?: Record<string, unknown>;
}

export interface RecordEventInput {
  event: AuditEvent;
}

export interface IAuditService {
  /**
   * Records a security event. Best-effort. Never throws. (D27)
   * NOT a tamper-evident or compliance-grade audit trail.
   */
  record(input: RecordEventInput): void;
}
