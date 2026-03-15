/**
 * Authorization context. Carries subject (RBAC) and extensible attributes (ABAC).
 * Defined in domain so PolicyRule can reference it without crossing layers.
 */
export interface PolicyContext {
  userId: string;
  tenantId: string;
  roleId: string;
  branchId?: string | null;
  departmentId?: string | null;
  /** ABAC: attributes of the resource being accessed (e.g. ownerId, status). */
  resourceAttributes?: Record<string, unknown>;
  /** ABAC: environment attributes (e.g. ipAddress, requestTime). */
  environmentAttributes?: Record<string, unknown>;
}
