export abstract class ShieldError extends Error {
  abstract readonly code: string;
  readonly context?: Record<string, unknown> | undefined;

  constructor(message: string, context?: Record<string, unknown> | undefined) {
    super(message);
    this.name = this.constructor.name;
    this.context = context;
    // Safe instanceof checks across CJS module boundaries
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON(): { name: string; code: string; message: string; context?: Record<string, unknown> | undefined } {
    return { name: this.name, code: this.code, message: this.message, context: this.context };
  }
}
