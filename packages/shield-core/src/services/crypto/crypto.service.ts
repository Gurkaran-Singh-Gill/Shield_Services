import type { ICryptoService, EncryptInput, EncryptOutput, DecryptInput, DecryptOutput } from './crypto.service.interface';
import type { IEncryptionProvider } from '../../providers/interfaces/encryption-provider.interface';
import type { IAuditService } from '../audit/audit.service.interface';

export class CryptoService implements ICryptoService {
  constructor(
    private readonly encryption: IEncryptionProvider,
    private readonly audit: IAuditService,
  ) {}

  async encrypt(input: EncryptInput): Promise<EncryptOutput> {
    const data = typeof input.data === 'string' ? Buffer.from(input.data, 'utf-8') : input.data;
    const payload = await this.encryption.encrypt(data);
    this.audit.record({ event: { type: 'crypto.encrypted', success: true, timestamp: new Date() } });
    return { payload };
  }

  async decrypt(input: DecryptInput): Promise<DecryptOutput> {
    const data = await this.encryption.decrypt(input.payload);
    this.audit.record({ event: { type: 'crypto.decrypted', success: true, timestamp: new Date() } });
    return { data, text: data.toString('utf-8') };
  }
}
