import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IBranchRepository } from '../../domain/repositories/branch.repository.interface';
import type { IDeleteBranchUseCase } from '../ports/in/delete-branch.usecase.port';
import { BRANCH_REPOSITORY } from '../constants';

@Injectable()
export class DeleteBranchUseCase implements IDeleteBranchUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(BRANCH_REPOSITORY) private readonly repository: IBranchRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const branch = await this.repository.findById(tenantId, id);
    if (!branch) return false;
    await this.repository.delete(tenantId, id);
    return true;
  }
}
