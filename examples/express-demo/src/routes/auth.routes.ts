import { Router } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import type { Shield } from '@shield-service/core';
import { ShieldExpress } from '@shield-service/express';

const prisma = new PrismaClient();

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const RefreshSchema = z.object({
  refreshToken: z.string(),
});

export function authRoutes(shield: Shield): Router {
  const router = Router();
  const se = new ShieldExpress(shield);

  // POST /auth/register
  router.post('/register', se.validate(RegisterSchema), async (req, res) => {
    try {
      const { email, password } = req.body as z.infer<typeof RegisterSchema>;
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        res.status(409).json({ error: { code: 'USER_EXISTS', message: 'Email already registered' } });
        return;
      }
      const { hash } = await shield.auth.hashPassword({ plaintext: password });
      const user = await prisma.user.create({ data: { email, passwordHash: hash, roles: ['user'] } });
      res.status(201).json({ id: user.id, email: user.email });
    } catch (err: unknown) {
      const e = err as { message?: string };
      res.status(500).json({ error: { code: 'REGISTER_FAILED', message: e.message } });
    }
  });

  // POST /auth/login
  router.post('/login', se.validate(LoginSchema), async (req, res) => {
    try {
      const { email, password } = req.body as z.infer<typeof LoginSchema>;
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        res.status(401).json({ error: { code: 'CREDENTIAL_INVALID', message: 'Invalid credentials' } });
        return;
      }
      const { valid } = await shield.auth.verifyPassword({ plaintext: password, hashed: user.passwordHash });
      if (!valid) {
        res.status(401).json({ error: { code: 'CREDENTIAL_INVALID', message: 'Invalid credentials' } });
        return;
      }
      const tokens = await shield.auth.createTokens({ principal: { id: user.id, roles: user.roles } });
      res.json(tokens);
    } catch (err: unknown) {
      const e = err as { message?: string };
      res.status(500).json({ error: { code: 'LOGIN_FAILED', message: e.message } });
    }
  });

  // POST /auth/refresh
  router.post('/refresh', se.validate(RefreshSchema), async (req, res) => {
    try {
      const { refreshToken } = req.body as z.infer<typeof RefreshSchema>;
      const tokens = await shield.auth.refreshTokens({ refreshToken });
      res.json(tokens);
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      res.status(401).json({ error: { code: e.code ?? 'REFRESH_FAILED', message: e.message } });
    }
  });

  // POST /auth/logout
  router.post('/logout', se.authenticate(), async (req, res) => {
    try {
      const { tokenId } = req.body as { tokenId?: string };
      if (tokenId) {
        await shield.auth.revokeRefreshToken({ tokenId });
      }
      res.json({ message: 'Logged out' });
    } catch {
      res.json({ message: 'Logged out' });
    }
  });

  return router;
}
