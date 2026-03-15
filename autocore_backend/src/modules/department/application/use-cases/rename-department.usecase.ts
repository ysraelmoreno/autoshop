import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IDepartmentRepository } from '../../domain/repositories/department.repository.interface';
import { toDepartmentResponse } from '../mappers/department.mapper';
import { DEPARTMENT_REPOSITORY } from '../constants';

@Injectable()
export class RenameDepartmentUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(DEPARTMENT_REPOSITORY)
    private readonly repository: IDepartmentRepository,
  ) {}

  async execute(id: string, name: string) {
    const tenantId = this.tenantContext.getTenantId();
    const dept = await this.repository.findById(tenantId, id);
    if (!dept) throw new Error('Department not found');

    const renamed = dept.rename(name);
    await this.repository.save(tenantId, renamed);
    return toDepartmentResponse(renamed);
  }
}
