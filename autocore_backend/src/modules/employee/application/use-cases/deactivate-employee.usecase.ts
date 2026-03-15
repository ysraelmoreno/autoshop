import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IEmployeeRepository } from '../../domain/repositories/employee.repository.interface';
import type { IDeactivateEmployeeUseCase } from '../ports/in/deactivate-employee.usecase.port';
import { toEmployeeResponse } from '../mappers/employee.mapper';
import { EMPLOYEE_REPOSITORY } from '../constants';

@Injectable()
export class DeactivateEmployeeUseCase implements IDeactivateEmployeeUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly repository: IEmployeeRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const employee = await this.repository.findById(tenantId, id);
    if (!employee) throw new Error('Employee not found');

    const deactivated = employee.deactivate();
    await this.repository.save(tenantId, deactivated);
    return toEmployeeResponse(deactivated);
  }
}
