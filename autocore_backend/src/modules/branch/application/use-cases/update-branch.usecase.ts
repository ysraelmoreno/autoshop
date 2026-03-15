import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IBranchRepository } from '../../domain/repositories/branch.repository.interface';
import type { UpdateBranchDto } from '../dto/update-branch.dto';
import type { IUpdateBranchUseCase } from '../ports/in/update-branch.usecase.port';
import { toBranchResponse } from '../mappers/branch.mapper';
import { BRANCH_REPOSITORY } from '../constants';

@Injectable()
export class UpdateBranchUseCase implements IUpdateBranchUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(BRANCH_REPOSITORY) private readonly repository: IBranchRepository,
  ) {}

  async execute(id: string, dto: UpdateBranchDto) {
    const tenantId = this.tenantContext.getTenantId();
    const branch = await this.repository.findById(tenantId, id);
    if (!branch) return null;
    const updated = dto.name != null ? branch.withName(dto.name) : branch;
    if (updated !== branch) {
      await this.repository.save(tenantId, updated);
    }
    return toBranchResponse(updated);
  }
}
