import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { EmployeeAggregate } from '../../domain/aggregates/employee.aggregate';
import type { IEmployeeRepository } from '../../domain/repositories/employee.repository.interface';
import type { IUserRegistrationPort } from '../ports/out/user-registration.port';
import type { CreateEmployeeDto } from '../dto/create-employee.dto';
import type { ICreateEmployeeUseCase } from '../ports/in/create-employee.usecase.port';
import { toEmployeeResponse } from '../mappers/employee.mapper';
import { EMPLOYEE_REPOSITORY, USER_REGISTRATION_PORT } from '../constants';

@Injectable()
export class CreateEmployeeUseCase implements ICreateEmployeeUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly repository: IEmployeeRepository,
    @Inject(USER_REGISTRATION_PORT)
    private readonly userRegistration: IUserRegistrationPort,
  ) {}

  async execute(dto: CreateEmployeeDto) {
    const tenantId = this.tenantContext.getTenantId();

    const { userId } = await this.userRegistration.registerUser(
      dto.email,
      dto.password,
      tenantId,
      dto.branchId,
      dto.departmentId,
    );

    const existing = await this.repository.findByUserId(tenantId, userId);
    if (existing) {
      throw new Error(
        'User is already registered as an employee in this tenant',
      );
    }

    const employee = EmployeeAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      userId,
      displayName: dto.displayName,
      position: dto.position,
      specializations: dto.specializations,
      branchId: dto.branchId,
      departmentId: dto.departmentId,
    });
    await this.repository.save(tenantId, employee);
    return toEmployeeResponse(employee);
  }
}
