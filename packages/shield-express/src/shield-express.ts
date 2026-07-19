import type { RequestHandler } from 'express';
import type { Shield } from '@shield-service/core';
import { createAuthenticateMiddleware } from './middleware/authenticate.middleware';
import { createAuthorizeMiddleware } from './middleware/authorize.middleware';
import { createValidateMiddleware } from './middleware/validate.middleware';
import { createProtectMiddleware } from './middleware/protect.middleware';

export class ShieldExpress {
  constructor(private readonly shield: Shield) {}

  /** Extracts and verifies the Bearer JWT. Attaches Principal to req.principal. */
  authenticate(): RequestHandler {
    return createAuthenticateMiddleware(this.shield.auth);
  }

  /** Requires req.principal to have the specified role. */
  authorize(role: string): RequestHandler {
    return createAuthorizeMiddleware(this.shield.access, role);
  }

  /** Validates req.body against schema. Strips unknown fields. Replaces req.body with clean data. */
  validate(schema: unknown): RequestHandler {
    return createValidateMiddleware(this.shield.validation, schema);
  }

  /** Applies security headers and rate limiting to every request. */
  protect(): RequestHandler {
    return createProtectMiddleware(this.shield.protection);
  }
}
