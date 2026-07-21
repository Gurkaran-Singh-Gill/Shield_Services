import type {
  ITokenProvider,
  ITokenStore,
  IPasswordHasher,
  ILogger,
  IClockProvider,
  IUUIDProvider,
  IEncryptionProvider,
  IValidationProvider,
  IRateLimitStore,
} from '../providers/interfaces';
import type { RateLimitContext } from '../types/common';

export interface ShieldAuthConfig {
  jwt: {
    /** @secret */
    secret: string;
    accessTokenTtlSeconds: number;
    refreshTokenTtlSeconds: number;
    issuer?: string;
    audience?: string;
  };
  password: {
    bcryptRounds?: number;
    /** @secret */
    pepper?: string;
  };
  clockSkewToleranceSeconds?: number;
}

export interface ShieldCryptoConfig {
  /** @secret RSA public key PEM */
  publicKey: string;
  /** @secret RSA private key PEM */
  privateKey: string;
}

export interface ShieldProtectionConfig {
  rateLimit: {
    windowMs: number;
    maxRequests: number;
    bucketSize?: number | undefined;
    refillRate?: number | undefined;
    keyStrategy: 'ip' | 'principalId' | 'custom';
    keyExtractor?: ((context: RateLimitContext) => string) | undefined;
    includeEndpoint?: boolean | undefined;
    bypassPrincipalIds?: string[] | undefined;
    tiers?: Record<string, { windowMs?: number; maxRequests?: number; bucketSize?: number; refillRate?: number }> | undefined;
  };
}

export interface ShieldAuditConfig {
  enabled?: boolean;
}

export interface ShieldValidationConfig {
  stripUnknownFields?: boolean;
}

export interface ShieldProvidersConfig {
  tokenProvider?: ITokenProvider;
  tokenStore?: ITokenStore;
  passwordHasher?: IPasswordHasher;
  logger?: ILogger;
  clockProvider?: IClockProvider;
  uuidProvider?: IUUIDProvider;
  encryptionProvider?: IEncryptionProvider;
  validationProvider?: IValidationProvider;
  rateLimitStore?: IRateLimitStore;
}

export interface ShieldConfig {
  auth: ShieldAuthConfig;
  crypto: ShieldCryptoConfig;
  protection: ShieldProtectionConfig;
  audit?: ShieldAuditConfig;
  validation?: ShieldValidationConfig;
  providers?: ShieldProvidersConfig;
}

/** Fields redacted in Shield.toJSON() / Shield.toString() (D21) */
export const SHIELD_SECRET_PATHS = [
  'auth.jwt.secret',
  'auth.password.pepper',
  'crypto.publicKey',
  'crypto.privateKey',
] as const;
