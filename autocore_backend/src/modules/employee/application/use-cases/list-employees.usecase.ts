import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IEmployeeRepository } from '../../domain/repositories/employee.repository.interface';
import type {
  IListEmployeesUseCase,
  ListEmployeesOptions,
} from '../ports/in/list-employees.usecase.port';
import { toEmployeeResponse } from '../mappers/employee.mapper';
import { EMPLOYEE_REPOSITORY } from '../constants';

@Injectable()
export class ListEmployeesUseCase implements IListEmployeesUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly repository: IEmployeeRepository,
  ) {}

  async execute(options?: ListEmployeesOptions) {
    const tenantId = this.tenantContext.getTenantId();
    const employees = await this.repository.listByTenant(tenantId, options);
    return employees.map(toEmployeeResponse);
  }
}
