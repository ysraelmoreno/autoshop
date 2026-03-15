import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { IRoleRepository } from '../../../auth/domain/repositories/role.repository.interface';
import type { IDeleteRoleUseCase } from '../ports/in/delete-role.usecase.port';
import { ROLE_REPOSITORY } from '../../../auth/application/constants';

@Injectable()
export class DeleteRoleUseCase implements IDeleteRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(tenantId: string, roleId: string): Promise<void> {
    const role = await this.roleRepository.findById(tenantId, roleId);
    if (!role) {
      throw new NotFoundException(`Role ${roleId} not found`);
    }
    await this.roleRepository.delete(tenantId, roleId);
  }
}
