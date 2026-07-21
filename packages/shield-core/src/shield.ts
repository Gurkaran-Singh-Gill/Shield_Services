import { applyDefaults } from './config/defaults';
import { validateConfig } from './config/validate';
import type { ShieldConfig } from './config/types';
import { SHIELD_SECRET_PATHS } from './config/types';
import { JwtTokenProvider } from './providers/defaults/jwt-token-provider';
import { InMemoryTokenStore } from './providers/defaults/in-memory-token-store';
import { BcryptPasswordHasher } from './providers/defaults/bcrypt-password-hasher';
import { ConsoleLogger } from './providers/defaults/console-logger';
import { NodeClockProvider } from './providers/defaults/node-clock-provider';
import { NodeUUIDProvider } from './providers/defaults/node-uuid-provider';
import { NodeEncryptionProvider } from './providers/defaults/node-encryption-provider';
import { ZodValidationProvider } from './providers/defaults/zod-validation-provider';
import { AuditService } from './services/audit/audit.service';
import { AuthService } from './services/auth/auth.service';
import { AccessService } from './services/access/access.service';
import { CryptoService } from './services/crypto/crypto.service';
import { ValidationService } from './services/validation/validation.service';
import { ProtectionService } from './services/protection/protection.service';
import type { IAuthService } from './services/auth/auth.service.interface';
import type { IAccessService } from './services/access/access.service.interface';
import type { ICryptoService } from './services/crypto/crypto.service.interface';
import type { IValidationService } from './services/validation/validation.service.interface';
import type { IProtectionService } from './services/protection/protection.service.interface';
import type { IAuditService } from './services/audit/audit.service.interface';

export class Shield {
  readonly auth: IAuthService;
  readonly access: IAccessService;
  readonly crypto: ICryptoService;
  readonly validation: IValidationService;
  readonly protection: IProtectionService;
  readonly audit: IAuditService;

  private readonly _config: ShieldConfig;

  constructor(config: ShieldConfig) {
    const withDefaults = applyDefaults(config);
    validateConfig(withDefaults);
    this._config = withDefaults;

    const logger           = config.providers?.logger           ?? new ConsoleLogger();
    const clock            = config.providers?.clockProvider    ?? new NodeClockProvider(withDefaults.auth.clockSkewToleranceSeconds ?? 30);
    const uuid             = config.providers?.uuidProvider     ?? new NodeUUIDProvider();
    const tokenProvider    = config.providers?.tokenProvider    ?? new JwtTokenProvider(withDefaults.auth.jwt, clock);
    const tokenStore       = config.providers?.tokenStore       ?? new InMemoryTokenStore();
    const passwordHasher   = config.providers?.passwordHasher   ?? new BcryptPasswordHasher(withDefaults.auth.password);
    const encryptionProvider = config.providers?.encryptionProvider ?? new NodeEncryptionProvider(withDefaults.crypto);
    const validationProvider = config.providers?.validationProvider ?? new ZodValidationProvider();

    const rateLimitStore    = config.providers?.rateLimitStore;

    const auditService      = new AuditService(logger);
    const authService       = new AuthService(tokenProvider, tokenStore, passwordHasher, uuid, auditService, withDefaults.auth);
    const accessService     = new AccessService(auditService);
    const cryptoService     = new CryptoService(encryptionProvider, auditService);
    const validationService = new ValidationService(validationProvider, auditService);
    const protectionService = new ProtectionService(withDefaults.protection, clock, auditService, rateLimitStore);

    this.auth       = authService;
    this.access     = accessService;
    this.crypto     = cryptoService;
    this.validation = validationService;
    this.protection = protectionService;
    this.audit      = auditService;
  }

  toJSON(): Record<string, unknown> {
    const safe = JSON.parse(JSON.stringify(this._config)) as Record<string, unknown>;
    for (const path of SHIELD_SECRET_PATHS) {
      this._redact(safe, path.split('.'));
    }
    return { shield: 'Shield', config: safe };
  }

  toString(): string { return '[Shield]'; }

  private _redact(obj: Record<string, unknown>, path: string[]): void {
    if (path.length === 1) {
      if (path[0] !== undefined && path[0] in obj) obj[path[0]] = '[REDACTED]';
      return;
    }
    const [head, ...tail] = path;
    if (head && obj[head] && typeof obj[head] === 'object') {
      this._redact(obj[head] as Record<string, unknown>, tail);
    }
  }
}
