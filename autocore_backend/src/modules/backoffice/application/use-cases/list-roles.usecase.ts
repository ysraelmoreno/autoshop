import { Inject, Injectable } from '@nestjs/common';
import type { IRoleRepository } from '../../../auth/domain/repositories/role.repository.interface';
import type { RoleAggregate } from '../../../auth/domain/aggregates/role.aggregate';
import type { IListRolesUseCase } from '../ports/in/list-roles.usecase.port';
import { ROLE_REPOSITORY } from '../../../auth/application/constants';

@Injectable()
export class ListRolesUseCase implements IListRolesUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(tenantId: string): Promise<RoleAggregate[]> {
    return this.roleRepository.findAllByTenant(tenantId);
  }
}
