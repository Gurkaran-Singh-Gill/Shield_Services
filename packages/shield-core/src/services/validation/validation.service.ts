import type { IValidationService, ValidateInput, ValidateOutput } from './validation.service.interface';
import type { IValidationProvider } from '../../providers/interfaces/validation-provider.interface';
import type { IAuditService } from '../audit/audit.service.interface';
import { ValidationError } from '../../errors/validation-error';

export class ValidationService implements IValidationService {
  constructor(
    private readonly provider: IValidationProvider,
    private readonly audit: IAuditService,
  ) {}

  validate<T>(input: ValidateInput): ValidateOutput<T> {
    const result = this.provider.validate<T>(input.schema, input.data);
    if (!result.ok) {
      this.audit.record({ event: { type: 'validation.failed', success: false, timestamp: new Date(), context: { errorCount: result.errors.length } } });
      throw new ValidationError(result.errors);
    }
    return { data: result.data };
  }
}
