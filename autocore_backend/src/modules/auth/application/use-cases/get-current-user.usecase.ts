import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import {
  ROLE_REPOSITORY,
  TENANT_MEMBERSHIP_REPOSITORY,
} from '../constants';
import type { IRoleRepository } from '../../domain/repositories/role.repository.interface';
import type { ITenantMembershipRepository } from '../../domain/repositories/tenant-membership.repository.interface';
import type { ITenantRepository } from '../../../tenant/domain/repositories/tenant.repository.interface';
import { TENANT_REPOSITORY } from '../../../tenant/application/constants';
import type {
  CurrentUserDto,
  IGetCurrentUserUseCase,
} from '../ports/in/get-current-user.usecase.port';

@Injectable()
export class GetCurrentUserUseCase implements IGetCurrentUserUseCase {
  constructor(
    @Inject(TENANT_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepo: ITenantMembershipRepository,
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepo: IRoleRepository,
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepo: ITenantRepository,
  ) {}

  async execute(
    userId: string,
    tenantId: string,
    email: string,
  ): Promise<CurrentUserDto> {
    const membership = await this.membershipRepo.findByUserAndTenant(
      userId,
      tenantId,
    );
    if (!membership) throw new ForbiddenException('No membership');

    const [role, tenant] = await Promise.all([
      this.roleRepo.findById(tenantId, membership.roleId),
      this.tenantRepo.findById(tenantId),
    ]);

    return {
      userId,
      email,
      tenantId,
      branchId: membership.branchId ?? null,
      roleName: role?.name ?? 'STAFF',
      permissions: role ? role.permissions.map((p) => p.toString()) : [],
      onboardingCompleted: tenant?.onboardingCompleted ?? false,
    };
  }
}
