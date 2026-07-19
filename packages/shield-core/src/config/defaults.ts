import type { ShieldConfig } from './types';


export function applyDefaults(config: ShieldConfig): ShieldConfig {
  return {
    ...config,
    auth: {
      ...config.auth,
      clockSkewToleranceSeconds: config.auth.clockSkewToleranceSeconds ?? 30,
      password: {
        bcryptRounds: config.auth.password.bcryptRounds ?? 12,
        ...config.auth.password,
      },
    },
    audit: {
      enabled: true,
      ...config.audit,
    },
    validation: {
      stripUnknownFields: true,
      ...config.validation,
    },
  };
}
