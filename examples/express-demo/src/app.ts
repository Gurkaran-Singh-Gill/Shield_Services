import express from 'express';
import { Shield } from '@shield-service/core';
import { ShieldExpress } from '@shield-service/express';
import { authRoutes } from './routes/auth.routes';
import { userRoutes } from './routes/user.routes';
import { protectedRoutes } from './routes/protected.routes';

export function createApp(shield: Shield): express.Application {
  const app = express();
  const se = new ShieldExpress(shield);

  app.use(express.json());
  app.use(se.protect()); // Security headers + rate limiting on all routes

  app.use('/auth', authRoutes(shield));
  app.use('/users', se.authenticate(), userRoutes());
  app.use('/admin', se.authenticate(), se.authorize('admin'), protectedRoutes());

  // Global error handler
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const e = err as { code?: string; message?: string; status?: number };
    res.status(e.status ?? 500).json({ error: { code: e.code ?? 'INTERNAL_ERROR', message: e.message ?? 'Something went wrong' } });
  });

  return app;
}
