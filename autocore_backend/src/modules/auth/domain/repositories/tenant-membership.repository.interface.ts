import type { TenantMembership } from '../entities/tenant-membership.entity';

/**
 * TenantMembership repository port. REGRA M1: tenantId where applicable.
 */
export interface ITenantMembershipRepository {
  findByUserAndTenant(
    userId: string,
    tenantId: string,
  ): Promise<TenantMembership | null>;
  findAllByUser(userId: string): Promise<TenantMembership[]>;
  save(tenantId: string, membership: TenantMembership): Promise<void>;
}
