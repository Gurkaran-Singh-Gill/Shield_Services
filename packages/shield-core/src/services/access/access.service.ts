import type { IAccessService, HasRoleInput, HasAnyRoleInput, HasAllRolesInput, RequireRoleInput } from './access.service.interface';
import type { IAuditService } from '../audit/audit.service.interface';
import { AuthorizationError } from '../../errors/authorization-error';

export class AccessService implements IAccessService {
  constructor(private readonly audit: IAuditService) {}

  hasRole(input: HasRoleInput): boolean {
    return input.principal.roles.includes(input.role);
  }

  hasAnyRole(input: HasAnyRoleInput): boolean {
    return input.roles.some((r) => input.principal.roles.includes(r));
  }

  hasAllRoles(input: HasAllRolesInput): boolean {
    return input.roles.every((r) => input.principal.roles.includes(r));
  }

  requireRole(input: RequireRoleInput): void {
    const granted = this.hasRole(input);
    this.audit.record({
      event: {
        type: granted ? 'access.role.granted' : 'access.role.denied',
        success: granted,
        principalId: input.principal.id,
        timestamp: new Date(),
        context: { requiredRole: input.role },
      },
    });
    if (!granted) {
      throw new AuthorizationError('INSUFFICIENT_ROLE', `Role '${input.role}' is required.`, { requiredRole: input.role });
    }
  }
}
