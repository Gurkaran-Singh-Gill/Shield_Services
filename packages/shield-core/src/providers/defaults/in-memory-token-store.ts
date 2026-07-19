import type { ITokenStore, StoredTokenMetadata } from '../interfaces/token-store.interface';

/**
 * In-memory refresh token store.
 *
 * @warning Development / single-instance use only.
 * State resets on process restart.
 * Replace with a persistent ITokenStore (Redis, PostgreSQL) in production.
 */
export class InMemoryTokenStore implements ITokenStore {
  private readonly revoked = new Set<string>();
  private readonly stored = new Map<string, StoredTokenMetadata>();

  async store(tokenId: string, metadata: StoredTokenMetadata): Promise<void> {
    this.stored.set(tokenId, metadata);
  }

  async revoke(tokenId: string): Promise<void> {
    this.revoked.add(tokenId);
    this.stored.delete(tokenId);
  }

  async isRevoked(tokenId: string): Promise<boolean> {
    return this.revoked.has(tokenId);
  }

  async revokeAllForPrincipal(principalId: string): Promise<void> {
    for (const [tokenId, metadata] of this.stored.entries()) {
      if (metadata.principalId === principalId) {
        this.revoked.add(tokenId);
        this.stored.delete(tokenId);
      }
    }
  }
}
