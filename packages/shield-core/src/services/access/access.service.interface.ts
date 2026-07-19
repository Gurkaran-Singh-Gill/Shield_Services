import type { Principal } from '../../types/principal';

export interface HasRoleInput { principal: Principal; role: string }
export interface HasAnyRoleInput { principal: Principal; roles: string[] }
export interface HasAllRolesInput { principal: Principal; roles: string[] }
export interface RequireRoleInput { principal: Principal; role: string }

export interface IAccessService {
  hasRole(input: HasRoleInput): boolean;
  hasAnyRole(input: HasAnyRoleInput): boolean;
  hasAllRoles(input: HasAllRolesInput): boolean;
  requireRole(input: RequireRoleInput): void;
}
