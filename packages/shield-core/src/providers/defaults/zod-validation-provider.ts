import { ZodSchema } from 'zod';
import type { IValidationProvider, ValidationResult, ValidationFieldError } from '../interfaces/validation-provider.interface';

/**
 * Zod-backed validation provider.
 * Strips unknown fields by default. (D26)
 * Validates shape only — does NOT sanitize or escape values.
 */
export class ZodValidationProvider implements IValidationProvider {
  validate<T>(schema: unknown, data: unknown): ValidationResult<T> {
    if (!(schema instanceof ZodSchema)) {
      return { ok: false, errors: [{ field: '', message: 'Schema must be a Zod schema instance', code: 'invalid_schema' }] };
    }
    const result = schema.safeParse(data);
    if (result.success) {
      return { ok: true, data: result.data as T };
    }
    const errors: ValidationFieldError[] = result.error.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
      code: e.code,
    }));
    return { ok: false, errors };
  }
}
