/**
 * Base contract for tenant-aware repositories.
 * REGRA M1: All repository methods must receive tenantId as explicit first parameter.
 * Module repository interfaces should extend this or follow the same signature pattern.
 */
export interface ITenantAwareRepository<T> {
  findById(tenantId: string, id: string): Promise<T | null>;
  save(tenantId: string, entity: T): Promise<void>;
  delete(tenantId: string, id: string): Promise<void>;
}
