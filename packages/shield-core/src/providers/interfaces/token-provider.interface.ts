import type { Principal } from '../../types/principal';

export interface TokenSignOptions {
  expiresInSeconds: number;
  issuer?: string | undefined;
  audience?: string | undefined;
  tokenId?: string | undefined;
}

export interface ITokenProvider {
  sign(principal: Principal, options: TokenSignOptions): Promise<string>;
  verify(token: string): Promise<Principal & { tokenId?: string | undefined }>;
}
