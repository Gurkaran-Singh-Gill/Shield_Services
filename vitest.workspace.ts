import { defineWorkspace } from 'vitest/config';

export default defineWorkspace([
  'packages/shield-core/vitest.config.ts',
  'packages/shield-express/vitest.config.ts',
]);
