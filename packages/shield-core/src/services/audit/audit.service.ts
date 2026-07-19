import type { IAuditService, RecordEventInput } from './audit.service.interface';
import type { ILogger } from '../../providers/interfaces/logger.interface';

export class AuditService implements IAuditService {
  constructor(private readonly logger: ILogger) {}

  record(input: RecordEventInput): void {
    try {
      const { event } = input;
      const level = event.success ? 'info' : 'warn';
      this.logger[level](`[audit] ${event.type}`, {
        principalId: event.principalId,
        success: event.success,
        timestamp: event.timestamp.toISOString(),
        ...event.context,
      });
    } catch {
      // Swallow silently — best-effort logging (D27)
    }
  }
}
