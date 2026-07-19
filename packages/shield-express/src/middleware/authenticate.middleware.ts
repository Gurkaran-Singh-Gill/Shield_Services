import type { Request, Response, NextFunction } from 'express';
import type { IAuthService } from '@shield-service/core';

export function createAuthenticateMiddleware(auth: IAuthService) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith('Bearer ')) {
        res.status(401).json({ error: { code: 'TOKEN_MISSING', message: 'Authorization: Bearer <token> header is required' } });
        return;
      }
      const token = authHeader.slice(7);
      const { principal } = await auth.verifyAccessToken({ token });
      req.principal = principal;
      next();
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      res.status(401).json({ error: { code: e.code ?? 'TOKEN_INVALID', message: e.message ?? 'Unauthorized' } });
    }
  };
}
