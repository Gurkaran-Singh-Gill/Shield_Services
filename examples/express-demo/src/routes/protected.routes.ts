import { Router } from 'express';

export function protectedRoutes(): Router {
  const router = Router();

  // GET /admin/dashboard — requires authenticate() + authorize('admin')
  router.get('/dashboard', (_req, res) => {
    res.json({ message: 'Welcome to the admin dashboard' });
  });

  return router;
}
