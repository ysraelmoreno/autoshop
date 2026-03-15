/**
 * Role name value object. Roles: ADMIN, MANAGER, STAFF.
 */
export const ROLES = ['ADMIN', 'MANAGER', 'STAFF'] as const;
export type RoleName = (typeof ROLES)[number];

export function isRoleName(s: string): s is RoleName {
  return ROLES.includes(s as RoleName);
}
