import type { ShieldConfig } from './types';
import { ShieldError } from '../errors/shield-error';

class ConfigError extends ShieldError {
  readonly code = 'CONFIG_INVALID' as const;
}

export function validateConfig(config: ShieldConfig): void {
  if (!config.auth?.jwt?.secret || config.auth.jwt.secret.trim().length < 32) {
    throw new ConfigError('auth.jwt.secret must be at least 32 characters');
  }
  if (!config.auth.jwt.accessTokenTtlSeconds || config.auth.jwt.accessTokenTtlSeconds <= 0) {
    throw new ConfigError('auth.jwt.accessTokenTtlSeconds must be a positive number');
  }
  if (!config.auth.jwt.refreshTokenTtlSeconds || config.auth.jwt.refreshTokenTtlSeconds <= 0) {
    throw new ConfigError('auth.jwt.refreshTokenTtlSeconds must be a positive number');
  }
  if (!config.crypto?.publicKey || !config.crypto.publicKey.includes('PUBLIC KEY')) {
    throw new ConfigError('crypto.publicKey must be a valid PEM public key');
  }
  if (!config.crypto?.privateKey || !config.crypto.privateKey.includes('PRIVATE KEY')) {
    throw new ConfigError('crypto.privateKey must be a valid PEM private key');
  }
  if (!config.protection?.rateLimit?.windowMs || config.protection.rateLimit.windowMs <= 0) {
    throw new ConfigError('protection.rateLimit.windowMs must be a positive number');
  }
  if (!config.protection?.rateLimit?.maxRequests || config.protection.rateLimit.maxRequests <= 0) {
    throw new ConfigError('protection.rateLimit.maxRequests must be a positive number');
  }
  if (
    config.protection.rateLimit.keyStrategy === 'custom' &&
    typeof config.protection.rateLimit.keyExtractor !== 'function'
  ) {
    throw new ConfigError('protection.rateLimit.keyExtractor is required when keyStrategy is "custom"');
  }
}
