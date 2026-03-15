import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IDepartmentRepository } from '../../domain/repositories/department.repository.interface';
import type { IListDepartmentsUseCase, ListDepartmentsOptions } from '../ports/in/list-departments.usecase.port';
import { toDepartmentResponse } from '../mappers/department.mapper';
import { DEPARTMENT_REPOSITORY } from '../constants';

@Injectable()
export class ListDepartmentsUseCase implements IListDepartmentsUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(DEPARTMENT_REPOSITORY)
    private readonly repository: IDepartmentRepository,
  ) {}

  async execute(options?: ListDepartmentsOptions) {
    const tenantId = this.tenantContext.getTenantId();
    const departments = await this.repository.listByTenant(tenantId, options);
    return departments.map(toDepartmentResponse);
  }
}
