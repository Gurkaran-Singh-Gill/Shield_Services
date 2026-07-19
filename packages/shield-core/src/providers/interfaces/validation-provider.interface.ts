export interface ValidationFieldError {
  field: string;
  message: string;
  code: string;
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: ValidationFieldError[] };

export interface IValidationProvider {
  validate<T>(schema: unknown, data: unknown): ValidationResult<T>;
}
