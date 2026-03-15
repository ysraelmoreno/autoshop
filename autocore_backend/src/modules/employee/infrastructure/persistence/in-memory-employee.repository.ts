import { Injectable } from '@nestjs/common';
import type { EmployeeAggregate } from '../../domain/aggregates/employee.aggregate';
import type {
  EmployeeListOptions,
  IEmployeeRepository,
} from '../../domain/repositories/employee.repository.interface';

@Injectable()
export class InMemoryEmployeeRepository implements IEmployeeRepository {
  private readonly store = new Map<string, EmployeeAggregate>();

  private key(tenantId: string, id: string): string {
    return `${tenantId}:${id}`;
  }

  async findById(
    tenantId: string,
    id: string,
  ): Promise<EmployeeAggregate | null> {
    return this.store.get(this.key(tenantId, id)) ?? null;
  }

  async findByUserId(
    tenantId: string,
    userId: string,
  ): Promise<EmployeeAggregate | null> {
    return (
      [...this.store.values()].find(
        (e) => e.tenantId === tenantId && e.userId === userId,
      ) ?? null
    );
  }

  async listByTenant(
    tenantId: string,
    options?: EmployeeListOptions,
  ): Promise<EmployeeAggregate[]> {
    let results = [...this.store.values()].filter(
      (e) => e.tenantId === tenantId,
    );
    if (options?.branchId) {
      results = results.filter((e) => e.branchId === options.branchId);
    }
    if (options?.departmentId) {
      results = results.filter((e) => e.departmentId === options.departmentId);
    }
    if (options?.isActive !== undefined) {
      results = results.filter((e) => e.isActive === options.isActive);
    }
    if (options?.position) {
      results = results.filter((e) => e.position === options.position);
    }
    return results;
  }

  async save(tenantId: string, employee: EmployeeAggregate): Promise<void> {
    this.store.set(this.key(tenantId, employee.id), employee);
  }
}
