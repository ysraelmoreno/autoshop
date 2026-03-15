import type { EmployeeAggregate } from '../aggregates/employee.aggregate';

export interface EmployeeListOptions {
  branchId?: string;
  departmentId?: string;
  isActive?: boolean;
  position?: string;
}

export interface IEmployeeRepository {
  findById(tenantId: string, id: string): Promise<EmployeeAggregate | null>;
  findByUserId(
    tenantId: string,
    userId: string,
  ): Promise<EmployeeAggregate | null>;
  listByTenant(
    tenantId: string,
    options?: EmployeeListOptions,
  ): Promise<EmployeeAggregate[]>;
  save(tenantId: string, employee: EmployeeAggregate): Promise<void>;
}
