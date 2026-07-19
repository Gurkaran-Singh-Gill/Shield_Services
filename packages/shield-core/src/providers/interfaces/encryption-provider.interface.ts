export interface EncryptedPayload {
  encryptedKey: string;
  iv: string;
  ciphertext: string;
  algorithm: string;
}

export interface IEncryptionProvider {
  encrypt(data: Buffer): Promise<EncryptedPayload>;
  decrypt(payload: EncryptedPayload): Promise<Buffer>;
}
