export interface StoredTokenMetadata {
  principalId: string;
  issuedAt: Date;
  expiresAt: Date;
}

export interface ITokenStore {
  store(tokenId: string, metadata: StoredTokenMetadata): Promise<void>;
  revoke(tokenId: string): Promise<void>;
  isRevoked(tokenId: string): Promise<boolean>;
  revokeAllForPrincipal(principalId: string): Promise<void>;
}
