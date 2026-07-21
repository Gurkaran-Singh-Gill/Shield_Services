import jwt from 'jsonwebtoken';
import type { ITokenProvider, TokenSignOptions } from '../interfaces/token-provider.interface';
import type { IClockProvider } from '../interfaces/clock-provider.interface';
import type { Principal } from '../../types/principal';
import type { ShieldAuthConfig } from '../../config/types';
import { AuthError } from '../../errors/auth-error';

export class JwtTokenProvider implements ITokenProvider {
  constructor(
    private readonly config: ShieldAuthConfig['jwt'],
    private readonly clock: IClockProvider,
  ) {}

  async sign(principal: Principal, options: TokenSignOptions): Promise<string> {
    return new Promise((resolve, reject) => {
      const payload = {
        id: principal.id,
        roles: principal.roles,
        ...(principal.claims ? { claims: principal.claims } : {}),
      };
      const issuer = options.issuer ?? this.config.issuer;
      const audience = options.audience ?? this.config.audience;

      jwt.sign(
        payload,
        this.config.secret,
        {
          expiresIn: options.expiresInSeconds,
          ...(issuer ? { issuer } : {}),
          ...(audience ? { audience } : {}),
          ...(options.tokenId ? { jwtid: options.tokenId } : {}),
        },
        (err, token) => {
          if (err || !token) {
            return reject(new AuthError('TOKEN_GENERATION_FAILED', err?.message ?? 'Token generation failed'));
          }
          resolve(token);
        },
      );
    });
  }

  async verify(token: string): Promise<Principal & { tokenId?: string | undefined }> {
    return new Promise((resolve, reject) => {
      jwt.verify(
        token,
        this.config.secret,
        {
          ...(this.config.issuer ? { issuer: this.config.issuer } : {}),
          ...(this.config.audience ? { audience: this.config.audience } : {}),
          clockTolerance: this.clock.skewToleranceSeconds(),
        },
        (err, decoded) => {
          if (err) {
            if (err.name === 'TokenExpiredError') {
              return reject(new AuthError('TOKEN_EXPIRED', 'Access token has expired'));
            }
            return reject(new AuthError('TOKEN_INVALID', err.message));
          }
          const p = decoded as Record<string, unknown>;
          resolve({
            id: p['id'] as string,
            roles: (p['roles'] as string[]) ?? [],
            claims: p['claims'] as Record<string, unknown> | undefined,
            tokenId: p['jti'] as string | undefined,
          });
        },
      );
    });
  }
}
