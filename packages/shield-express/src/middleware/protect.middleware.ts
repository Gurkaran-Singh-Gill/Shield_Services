import type { Request, Response, NextFunction } from 'express';
import type { IProtectionService } from '@shield-service/core';

export function createProtectMiddleware(protection: IProtectionService) {
  const securityHeaders = protection.getSecurityHeaders();

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    for (const [key, value] of Object.entries(securityHeaders)) {
      res.setHeader(key, value);
    }
    try {
      const result = await protection.checkRateLimit({
        context: { ip: req.ip, principalId: req.principal?.id, endpoint: req.path },
      });

      if (result.limit !== Infinity) {
        res.setHeader('X-RateLimit-Limit', result.limit.toString());
        res.setHeader('X-RateLimit-Remaining', result.remaining.toString());
        res.setHeader('X-RateLimit-Reset', Math.ceil(result.resetAt / 1000).toString());
      }

      next();
    } catch (err: unknown) {
      const e = err as {
        code?: string;
        message?: string;
        retryAfterMs?: number;
        limit?: number;
        remaining?: number;
        resetAt?: number;
      };

      if (e.limit !== undefined && e.limit !== Infinity) {
        res.setHeader('X-RateLimit-Limit', e.limit.toString());
        res.setHeader('X-RateLimit-Remaining', (e.remaining ?? 0).toString());
        if (e.resetAt) {
          res.setHeader('X-RateLimit-Reset', Math.ceil(e.resetAt / 1000).toString());
        }
      }

      if (e.retryAfterMs !== undefined) {
        const retryAfterSeconds = Math.ceil(e.retryAfterMs / 1000);
        res.setHeader('Retry-After', retryAfterSeconds.toString());
      }

      res.status(429).json({
        error: {
          code: e.code ?? 'RATE_LIMIT_EXCEEDED',
          message: e.message,
          retryAfterMs: e.retryAfterMs,
        },
      });
    }
  };
}
