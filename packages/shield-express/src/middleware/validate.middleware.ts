import type { Request, Response, NextFunction } from 'express';
import type { IValidationService } from '@shield-service/core';
import { ValidationError } from '@shield-service/core';

export function createValidateMiddleware(validation: IValidationService, schema: unknown) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { data } = validation.validate({ schema, data: req.body });
      req.body = data;
      next();
    } catch (err: unknown) {
      if (err instanceof ValidationError) {
        res.status(400).json({ error: { code: err.code, message: err.message, fields: err.fields } });
        return;
      }
      const e = err as { message?: string };
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: e.message ?? 'Bad request' } });
    }
  };
}
