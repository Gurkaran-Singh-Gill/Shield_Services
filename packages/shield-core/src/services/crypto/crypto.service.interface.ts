import type { EncryptedPayload } from '../../providers/interfaces/encryption-provider.interface';

export interface EncryptInput { data: Buffer | string }
export interface EncryptOutput { payload: EncryptedPayload }
export interface DecryptInput { payload: EncryptedPayload }
export interface DecryptOutput { data: Buffer; text: string }

export interface ICryptoService {
  encrypt(input: EncryptInput): Promise<EncryptOutput>;
  decrypt(input: DecryptInput): Promise<DecryptOutput>;
}
