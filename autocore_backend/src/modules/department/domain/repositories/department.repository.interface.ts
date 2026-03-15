import type { DepartmentAggregate } from '../aggregates/department.aggregate';

export interface DepartmentListOptions {
  isActive?: boolean;
  type?: string;
}

export interface IDepartmentRepository {
  findById(
    tenantId: string,
    id: string,
  ): Promise<DepartmentAggregate | null>;

  findByType(
    tenantId: string,
    type: string,
  ): Promise<DepartmentAggregate | null>;

  listByTenant(
    tenantId: string,
    options?: DepartmentListOptions,
  ): Promise<DepartmentAggregate[]>;

  save(tenantId: string, department: DepartmentAggregate): Promise<void>;
}
