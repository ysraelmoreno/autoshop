import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { DepartmentAggregate } from '../../domain/aggregates/department.aggregate';
import type { IDepartmentRepository } from '../../domain/repositories/department.repository.interface';
import { isSystemType } from '../../domain/value-objects/department-type.vo';
import type { CreateDepartmentDto } from '../dto/create-department.dto';
import type { ICreateDepartmentUseCase } from '../ports/in/create-department.usecase.port';
import { toDepartmentResponse } from '../mappers/department.mapper';
import { DEPARTMENT_REPOSITORY } from '../constants';

@Injectable()
export class CreateDepartmentUseCase implements ICreateDepartmentUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(DEPARTMENT_REPOSITORY)
    private readonly repository: IDepartmentRepository,
  ) {}

  async execute(dto: CreateDepartmentDto) {
    const tenantId = this.tenantContext.getTenantId();

    if (isSystemType(dto.type)) {
      const existing = await this.repository.findByType(tenantId, dto.type);
      if (existing) {
        throw new Error(
          `A ${dto.type} department already exists for this tenant`,
        );
      }
    }

    const department = DepartmentAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      name: dto.name.trim(),
      type: dto.type,
    });

    await this.repository.save(tenantId, department);
    return toDepartmentResponse(department);
  }
}
