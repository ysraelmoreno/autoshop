import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IBranchRepository } from '../../domain/repositories/branch.repository.interface';
import type { IGetBranchUseCase } from '../ports/in/get-branch.usecase.port';
import { toBranchResponse } from '../mappers/branch.mapper';
import { BRANCH_REPOSITORY } from '../constants';

@Injectable()
export class GetBranchUseCase implements IGetBranchUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(BRANCH_REPOSITORY) private readonly repository: IBranchRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const branch = await this.repository.findById(tenantId, id);
    return branch ? toBranchResponse(branch) : null;
  }
}
