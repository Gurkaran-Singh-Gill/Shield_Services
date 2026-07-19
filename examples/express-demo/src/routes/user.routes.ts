import { Router } from 'express';

export function userRoutes(): Router {
  const router = Router();

  // GET /users/me — requires authenticate()
  router.get('/me', (req, res) => {
    res.json({ principal: req.principal });
  });

  return router;
}
