import { Inject, Injectable } from '@nestjs/common';
import type { ITenantMembershipRepository } from '../../domain/repositories/tenant-membership.repository.interface';
import type {
  IListTenantsUseCase,
  TenantMembershipInfo,
} from '../ports/in/list-tenants.usecase.port';
import { TENANT_MEMBERSHIP_REPOSITORY } from '../constants';

@Injectable()
export class ListTenantsUseCase implements IListTenantsUseCase {
  constructor(
    @Inject(TENANT_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: ITenantMembershipRepository,
  ) {}

  async execute(userId: string): Promise<TenantMembershipInfo[]> {
    const memberships =
      await this.membershipRepository.findAllByUser(userId);
    return memberships.map((m) => ({
      tenantId: m.tenantId,
      roleId: m.roleId,
      branchId: m.branchId,
    }));
  }
}
