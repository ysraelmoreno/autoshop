import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IBranchRepository } from '../../domain/repositories/branch.repository.interface';
import type { IListBranchesUseCase } from '../ports/in/list-branches.usecase.port';
import { toBranchResponse } from '../mappers/branch.mapper';
import { BRANCH_REPOSITORY } from '../constants';

@Injectable()
export class ListBranchesUseCase implements IListBranchesUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(BRANCH_REPOSITORY) private readonly repository: IBranchRepository,
  ) {}

  async execute() {
    const tenantId = this.tenantContext.getTenantId();
    const branches = await this.repository.list(tenantId);
    return branches.map(toBranchResponse);
  }
}
