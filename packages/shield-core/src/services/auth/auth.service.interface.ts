import type { Principal } from '../../types/principal';

export interface HashPasswordInput { plaintext: string }
export interface HashPasswordOutput { hash: string }

export interface VerifyPasswordInput { plaintext: string; hashed: string }
export interface VerifyPasswordOutput { valid: boolean }

export interface CreateTokensInput { principal: Principal }
export interface CreateTokensOutput {
  accessToken: string;
  refreshToken: string;
  refreshTokenId: string;
}

export interface VerifyAccessTokenInput { token: string }
export interface VerifyAccessTokenOutput { principal: Principal }

export interface RefreshTokensInput { refreshToken: string }
export interface RefreshTokensOutput {
  accessToken: string;
  refreshToken: string;
  refreshTokenId: string;
}

export interface RevokeRefreshTokenInput { tokenId: string }
export interface RevokeAllTokensInput { principalId: string }

export interface IAuthService {
  hashPassword(input: HashPasswordInput): Promise<HashPasswordOutput>;
  verifyPassword(input: VerifyPasswordInput): Promise<VerifyPasswordOutput>;
  createTokens(input: CreateTokensInput): Promise<CreateTokensOutput>;
  verifyAccessToken(input: VerifyAccessTokenInput): Promise<VerifyAccessTokenOutput>;
  refreshTokens(input: RefreshTokensInput): Promise<RefreshTokensOutput>;
  revokeRefreshToken(input: RevokeRefreshTokenInput): Promise<void>;
  revokeAllTokens(input: RevokeAllTokensInput): Promise<void>;
}
