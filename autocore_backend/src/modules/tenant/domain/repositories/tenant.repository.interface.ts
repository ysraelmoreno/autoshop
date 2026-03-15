import type { TenantAggregate } from '../aggregates/tenant.aggregate';

/**
 * Architectural exception to REGRA M1: Tenant IS the tenant, so methods
 * don't receive tenantId as a parameter — the aggregate's own id is the tenantId.
 */
export interface ITenantRepository {
  findById(id: string): Promise<TenantAggregate | null>;
  findByTaxId(taxId: string): Promise<TenantAggregate | null>;
  findByIds(ids: string[]): Promise<TenantAggregate[]>;
  findAll(): Promise<TenantAggregate[]>;
  save(tenant: TenantAggregate): Promise<void>;
  delete(id: string): Promise<void>;
}
