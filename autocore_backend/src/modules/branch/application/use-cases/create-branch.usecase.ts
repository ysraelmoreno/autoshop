import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { BranchAggregate } from '../../domain/aggregates/branch.aggregate';
import type { IBranchRepository } from '../../domain/repositories/branch.repository.interface';
import type { CreateBranchDto } from '../dto/create-branch.dto';
import type { ICreateBranchUseCase } from '../ports/in/create-branch.usecase.port';
import { toBranchResponse } from '../mappers/branch.mapper';
import { BRANCH_REPOSITORY } from '../constants';

@Injectable()
export class CreateBranchUseCase implements ICreateBranchUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(BRANCH_REPOSITORY) private readonly repository: IBranchRepository,
  ) {}

  async execute(dto: CreateBranchDto) {
    const tenantId = this.tenantContext.getTenantId();
    const existing = await this.repository.findByName(tenantId, dto.name.trim());
    if (existing) return null;
    const branch = BranchAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      name: dto.name,
    });
    await this.repository.save(tenantId, branch);
    return toBranchResponse(branch);
  }
}
