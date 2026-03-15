import type { RoleAggregate } from '../aggregates/role.aggregate';

export interface IRoleRepository {
  findById(tenantId: string, id: string): Promise<RoleAggregate | null>;
  findByName(
    tenantId: string,
    name: string,
    departmentId?: string | null,
  ): Promise<RoleAggregate | null>;
  findAllByTenant(tenantId: string): Promise<RoleAggregate[]>;
  save(tenantId: string, role: RoleAggregate): Promise<void>;
  delete(tenantId: string, id: string): Promise<void>;
}
