const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('Generating RSA key pair...');
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

const jwtSecret = crypto.randomBytes(32).toString('hex');

const envPath = path.join(__dirname, '.env');

// Format keys with literal \n characters
const formattedPrivateKey = privateKey.replace(/\r?\n/g, '\\n');
const formattedPublicKey = publicKey.replace(/\r?\n/g, '\\n');

const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/shield_demo?schema=public';

const envContent = `PORT=3000
DATABASE_URL="${dbUrl}"
JWT_SECRET="${jwtSecret}"
RSA_PRIVATE_KEY="${formattedPrivateKey}"
RSA_PUBLIC_KEY="${formattedPublicKey}"
`;

fs.writeFileSync(envPath, envContent, 'utf-8');
console.log('Successfully generated .env file with RSA keys and JWT secret!');
