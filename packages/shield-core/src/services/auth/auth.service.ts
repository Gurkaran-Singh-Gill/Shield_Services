import type { IAuthService, HashPasswordInput, HashPasswordOutput, VerifyPasswordInput, VerifyPasswordOutput, CreateTokensInput, CreateTokensOutput, VerifyAccessTokenInput, VerifyAccessTokenOutput, RefreshTokensInput, RefreshTokensOutput, RevokeRefreshTokenInput, RevokeAllTokensInput } from './auth.service.interface';
import type { ITokenProvider } from '../../providers/interfaces/token-provider.interface';
import type { ITokenStore } from '../../providers/interfaces/token-store.interface';
import type { IPasswordHasher } from '../../providers/interfaces/password-hasher.interface';
import type { IUUIDProvider } from '../../providers/interfaces/uuid-provider.interface';
import type { IAuditService } from '../audit/audit.service.interface';
import type { ShieldAuthConfig } from '../../config/types';
import { AuthError } from '../../errors/auth-error';

export class AuthService implements IAuthService {
  constructor(
    private readonly tokenProvider: ITokenProvider,
    private readonly tokenStore: ITokenStore,
    private readonly passwordHasher: IPasswordHasher,
    private readonly uuid: IUUIDProvider,
    private readonly audit: IAuditService,
    private readonly config: ShieldAuthConfig,
  ) {}

  async hashPassword(input: HashPasswordInput): Promise<HashPasswordOutput> {
    const hash = await this.passwordHasher.hash(input.plaintext);
    this.audit.record({ event: { type: 'auth.password.hashed', success: true, timestamp: new Date() } });
    return { hash };
  }

  async verifyPassword(input: VerifyPasswordInput): Promise<VerifyPasswordOutput> {
    const valid = await this.passwordHasher.verify(input.plaintext, input.hashed);
    this.audit.record({ event: { type: 'auth.password.verified', success: valid, timestamp: new Date() } });
    return { valid };
  }

  async createTokens(input: CreateTokensInput): Promise<CreateTokensOutput> {
    const refreshTokenId = this.uuid.generate();
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenProvider.sign(input.principal, {
        expiresInSeconds: this.config.jwt.accessTokenTtlSeconds,
        issuer: this.config.jwt.issuer,
        audience: this.config.jwt.audience,
      }),
      this.tokenProvider.sign(input.principal, {
        expiresInSeconds: this.config.jwt.refreshTokenTtlSeconds,
        issuer: this.config.jwt.issuer,
        audience: this.config.jwt.audience,
        tokenId: refreshTokenId,
      }),
    ]);
    await this.tokenStore.store(refreshTokenId, {
      principalId: input.principal.id,
      issuedAt: new Date(),
      expiresAt: new Date(Date.now() + this.config.jwt.refreshTokenTtlSeconds * 1000),
    });
    this.audit.record({ event: { type: 'auth.token.created', success: true, principalId: input.principal.id, timestamp: new Date() } });
    return { accessToken, refreshToken, refreshTokenId };
  }

  async verifyAccessToken(input: VerifyAccessTokenInput): Promise<VerifyAccessTokenOutput> {
    try {
      const principal = await this.tokenProvider.verify(input.token);
      this.audit.record({ event: { type: 'auth.token.verified', success: true, principalId: principal.id, timestamp: new Date() } });
      return { principal };
    } catch (err) {
      this.audit.record({ event: { type: 'auth.token.verified', success: false, timestamp: new Date() } });
      throw err;
    }
  }

  async refreshTokens(input: RefreshTokensInput): Promise<RefreshTokensOutput> {
    const verified = await this.tokenProvider.verify(input.refreshToken).catch(() => {
      throw new AuthError('TOKEN_INVALID', 'Refresh token is invalid or expired');
    });
    const tokenId = verified.tokenId;
    if (!tokenId) {
      throw new AuthError('TOKEN_INVALID', 'Refresh token has no token ID (jti)');
    }
    const revoked = await this.tokenStore.isRevoked(tokenId);
    if (revoked) {
      // Reuse detected — revoke all sessions (family invalidation)
      await this.tokenStore.revokeAllForPrincipal(verified.id);
      this.audit.record({ event: { type: 'auth.token.revoked', success: true, principalId: verified.id, timestamp: new Date(), context: { reason: 'reuse_detected' } } });
      throw new AuthError('REFRESH_TOKEN_REUSE_DETECTED', 'Refresh token reuse detected. All sessions revoked.');
    }
    await this.tokenStore.revoke(tokenId);
    const principal = { id: verified.id, roles: verified.roles, claims: verified.claims };
    const result = await this.createTokens({ principal });
    this.audit.record({ event: { type: 'auth.token.refreshed', success: true, principalId: verified.id, timestamp: new Date() } });
    return result;
  }

  async revokeRefreshToken(input: RevokeRefreshTokenInput): Promise<void> {
    await this.tokenStore.revoke(input.tokenId);
    this.audit.record({ event: { type: 'auth.token.revoked', success: true, timestamp: new Date(), context: { tokenId: input.tokenId } } });
  }

  async revokeAllTokens(input: RevokeAllTokensInput): Promise<void> {
    await this.tokenStore.revokeAllForPrincipal(input.principalId);
    this.audit.record({ event: { type: 'auth.token.revoke_all', success: true, principalId: input.principalId, timestamp: new Date() } });
  }
}
