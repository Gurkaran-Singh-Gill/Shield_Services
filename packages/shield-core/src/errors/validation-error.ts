import { ShieldError } from './shield-error';
import type { ValidationFieldError } from '../providers/interfaces/validation-provider.interface';

export class ValidationError extends ShieldError {
  readonly code = 'SCHEMA_MISMATCH' as const;
  readonly fields: ValidationFieldError[];

  constructor(fields: ValidationFieldError[], context?: Record<string, unknown>) {
    super('Validation failed', context);
    this.fields = fields;
  }
}
