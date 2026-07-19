import { PrismaClient } from '@prisma/client';
import type { ITokenStore, StoredTokenMetadata } from '@shield-service/core';

/**
 * Production ITokenStore backed by PostgreSQL via Prisma.
 * Replace InMemoryTokenStore with this in production deployments.
 */
export class PrismaTokenStore implements ITokenStore {
  constructor(private readonly prisma: PrismaClient) {}

  async store(tokenId: string, metadata: StoredTokenMetadata): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        tokenId,
        principalId: metadata.principalId,
        issuedAt: metadata.issuedAt,
        expiresAt: metadata.expiresAt,
      },
    });
  }

  async revoke(tokenId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenId },
      data: { revoked: true },
    });
  }

  async isRevoked(tokenId: string): Promise<boolean> {
    const token = await this.prisma.refreshToken.findUnique({ where: { tokenId } });
    if (!token) return true; // Not found = treat as revoked
    if (token.revoked) return true;
    if (token.expiresAt < new Date()) return true;
    return false;
  }

  async revokeAllForPrincipal(principalId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { principalId },
      data: { revoked: true },
    });
  }
}
