export interface TenantMembershipInfo {
  tenantId: string;
  roleId: string;
  branchId: string | null;
}

/**
 * Port (in): list tenants the authenticated user belongs to.
 */
export interface IListTenantsUseCase {
  execute(userId: string): Promise<TenantMembershipInfo[]>;
}
