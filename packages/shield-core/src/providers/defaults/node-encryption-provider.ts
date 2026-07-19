import {
  createPublicKey,
  createPrivateKey,
  publicEncrypt,
  privateDecrypt,
  randomBytes,
  createCipheriv,
  createDecipheriv,
} from 'node:crypto';
import type { IEncryptionProvider, EncryptedPayload } from '../interfaces/encryption-provider.interface';
import type { ShieldCryptoConfig } from '../../config/types';
import { CryptoError } from '../../errors/crypto-error';

export class NodeEncryptionProvider implements IEncryptionProvider {
  private readonly publicKey: ReturnType<typeof createPublicKey>;
  private readonly privateKey: ReturnType<typeof createPrivateKey>;

  constructor(config: ShieldCryptoConfig) {
    try {
      this.publicKey = createPublicKey(config.publicKey);
      this.privateKey = createPrivateKey(config.privateKey);
    } catch {
      throw new CryptoError('KEY_INVALID', 'Invalid RSA key provided in config. Keys must be PEM-encoded.');
    }
  }

  async encrypt(data: Buffer): Promise<EncryptedPayload> {
    try {
      const aesKey = randomBytes(32);
      const iv = randomBytes(16);
      const cipher = createCipheriv('aes-256-cbc', aesKey, iv);
      const ciphertext = Buffer.concat([cipher.update(data), cipher.final()]);
      const encryptedKey = publicEncrypt(this.publicKey, aesKey);
      return {
        encryptedKey: encryptedKey.toString('base64'),
        iv: iv.toString('base64'),
        ciphertext: ciphertext.toString('base64'),
        algorithm: 'aes-256-cbc',
      };
    } catch (err) {
      if (err instanceof CryptoError) throw err;
      throw new CryptoError('ENCRYPTION_FAILED', 'Encryption failed');
    }
  }

  async decrypt(payload: EncryptedPayload): Promise<Buffer> {
    try {
      const encryptedKey = Buffer.from(payload.encryptedKey, 'base64');
      const aesKey = privateDecrypt(this.privateKey, encryptedKey);
      const iv = Buffer.from(payload.iv, 'base64');
      const ciphertext = Buffer.from(payload.ciphertext, 'base64');
      const decipher = createDecipheriv(payload.algorithm as 'aes-256-cbc', aesKey, iv);
      return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    } catch (err) {
      if (err instanceof CryptoError) throw err;
      throw new CryptoError('DECRYPTION_FAILED', 'Decryption failed');
    }
  }
}
