// Main facade
export { Shield } from './shield';

// Types
export type { Principal } from './types/principal';
export type { RateLimitContext, LogContext } from './types/common';

// Errors
export { ShieldError } from './errors/shield-error';
export { AuthError } from './errors/auth-error';
export { AuthorizationError } from './errors/authorization-error';
export { CryptoError } from './errors/crypto-error';
export { ValidationError } from './errors/validation-error';
export { ProtectionError } from './errors/protection-error';

// Config types
export type { ShieldConfig, ShieldAuthConfig, ShieldCryptoConfig, ShieldProtectionConfig, ShieldAuditConfig, ShieldValidationConfig, ShieldProvidersConfig } from './config/types';

// Provider interfaces
export type { ITokenProvider, TokenSignOptions } from './providers/interfaces/token-provider.interface';
export type { ITokenStore, StoredTokenMetadata } from './providers/interfaces/token-store.interface';
export type { IPasswordHasher } from './providers/interfaces/password-hasher.interface';
export type { ILogger } from './providers/interfaces/logger.interface';
export type { IClockProvider } from './providers/interfaces/clock-provider.interface';
export type { IUUIDProvider } from './providers/interfaces/uuid-provider.interface';
export type { IEncryptionProvider, EncryptedPayload } from './providers/interfaces/encryption-provider.interface';
export type { IValidationProvider, ValidationResult, ValidationFieldError } from './providers/interfaces/validation-provider.interface';
export type { IRateLimitStore, TokenBucketConfig, RateLimitResult } from './providers/interfaces/rate-limit-store.interface';

// Service interfaces
export type { IAuthService } from './services/auth/auth.service.interface';
export type { IAccessService } from './services/access/access.service.interface';
export type { ICryptoService } from './services/crypto/crypto.service.interface';
export type { IValidationService } from './services/validation/validation.service.interface';
export type { IProtectionService } from './services/protection/protection.service.interface';
export type { IAuditService, AuditEvent, AuditEventType } from './services/audit/audit.service.interface';

// Default providers (for replacement/extension)
export { InMemoryTokenStore } from './providers/defaults/in-memory-token-store';
export { InMemoryRateLimitStore } from './providers/defaults/in-memory-rate-limit-store';
export { ConsoleLogger } from './providers/defaults/console-logger';

