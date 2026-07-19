import 'dotenv/config';
import { Shield } from '@shield-service/core';
import { createApp } from './app';

const shield = new Shield({
  auth: {
    jwt: {
      secret: process.env['JWT_SECRET']!,
      accessTokenTtlSeconds: 900,       // 15 min
      refreshTokenTtlSeconds: 604800,   // 7 days
      issuer: 'shield-demo',
    },
    password: { bcryptRounds: 12 },
  },
  crypto: {
    publicKey: process.env['RSA_PUBLIC_KEY']!.replace(/\\n/g, '\n'),
    privateKey: process.env['RSA_PRIVATE_KEY']!.replace(/\\n/g, '\n'),
  },
  protection: {
    rateLimit: { windowMs: 60_000, maxRequests: 100, keyStrategy: 'ip' },
  },
});

const app = createApp(shield);
const port = Number(process.env['PORT'] ?? 3000);

app.listen(port, () => {
  console.log(`[shield-demo] Listening on http://localhost:${port}`);
});
