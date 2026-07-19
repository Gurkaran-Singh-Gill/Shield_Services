import type { Request, Response, NextFunction } from 'express';
import type { IProtectionService } from '@shield-service/core';

export function createProtectMiddleware(protection: IProtectionService) {
  const securityHeaders = protection.getSecurityHeaders();
  return (req: Request, res: Response, next: NextFunction): void => {
    for (const [key, value] of Object.entries(securityHeaders)) {
      res.setHeader(key, value);
    }
    try {
      protection.checkRateLimit({
        context: { ip: req.ip, principalId: req.principal?.id, endpoint: req.path },
      });
      next();
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string; retryAfterMs?: number };
      res.status(429).json({ error: { code: e.code ?? 'RATE_LIMIT_EXCEEDED', message: e.message, retryAfterMs: e.retryAfterMs } });
    }
  };
}
