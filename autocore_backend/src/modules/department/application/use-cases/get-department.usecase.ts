import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IDepartmentRepository } from '../../domain/repositories/department.repository.interface';
import type { IGetDepartmentUseCase } from '../ports/in/get-department.usecase.port';
import { toDepartmentResponse } from '../mappers/department.mapper';
import { DEPARTMENT_REPOSITORY } from '../constants';

@Injectable()
export class GetDepartmentUseCase implements IGetDepartmentUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(DEPARTMENT_REPOSITORY)
    private readonly repository: IDepartmentRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const department = await this.repository.findById(tenantId, id);
    if (!department) throw new Error('Department not found');
    return toDepartmentResponse(department);
  }
}
