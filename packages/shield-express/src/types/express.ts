import type { Principal } from '@shield-service/core';

declare global {
  namespace Express {
    interface Request {
      principal?: Principal;
    }
  }
}
