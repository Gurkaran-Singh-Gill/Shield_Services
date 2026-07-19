import type { Request, Response, NextFunction } from 'express';
import type { IAccessService } from '@shield-service/core';

export function createAuthorizeMiddleware(access: IAccessService, role: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.principal) {
      res.status(401).json({ error: { code: 'PRINCIPAL_MISSING', message: 'Authentication required before authorization' } });
      return;
    }
    try {
      access.requireRole({ principal: req.principal, role });
      next();
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      res.status(403).json({ error: { code: e.code ?? 'INSUFFICIENT_ROLE', message: e.message ?? 'Forbidden' } });
    }
  };
}
