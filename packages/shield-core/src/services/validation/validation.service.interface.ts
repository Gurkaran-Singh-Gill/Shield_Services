export interface ValidateInput<TSchema = unknown> { schema: TSchema; data: unknown }
export interface ValidateOutput<T> { data: T }

export interface IValidationService {
  validate<T>(input: ValidateInput): ValidateOutput<T>;
}
