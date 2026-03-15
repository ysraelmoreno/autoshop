import type { DepartmentAggregate } from '../../domain/aggregates/department.aggregate';
import type {
  DepartmentListOptions,
  IDepartmentRepository,
} from '../../domain/repositories/department.repository.interface';

export class InMemoryDepartmentRepository implements IDepartmentRepository {
  private readonly store = new Map<string, DepartmentAggregate>();

  async findById(
    tenantId: string,
    id: string,
  ): Promise<DepartmentAggregate | null> {
    const dept = this.store.get(id);
    return dept && dept.tenantId === tenantId ? dept : null;
  }

  async findByType(
    tenantId: string,
    type: string,
  ): Promise<DepartmentAggregate | null> {
    for (const dept of this.store.values()) {
      if (dept.tenantId === tenantId && dept.type === type) return dept;
    }
    return null;
  }

  async listByTenant(
    tenantId: string,
    options?: DepartmentListOptions,
  ): Promise<DepartmentAggregate[]> {
    let result = [...this.store.values()].filter(
      (d) => d.tenantId === tenantId,
    );
    if (options?.isActive !== undefined) {
      result = result.filter((d) => d.isActive === options.isActive);
    }
    if (options?.type) {
      result = result.filter((d) => d.type === options.type);
    }
    return result.sort((a, b) => a.name.localeCompare(b.name));
  }

  async save(
    _tenantId: string,
    department: DepartmentAggregate,
  ): Promise<void> {
    this.store.set(department.id, department);
  }
}
