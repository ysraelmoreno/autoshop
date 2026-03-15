/**
 * Port (out): resolves the maximum approval amount for a given user within a tenant.
 * Returns null for unlimited (e.g. ADMIN), or a number cap (e.g. MANAGER).
 */
export interface IApprovalLimitResolver {
  getMaxApprovalAmount(
    tenantId: string,
    userId: string,
  ): Promise<number | null>;
}
