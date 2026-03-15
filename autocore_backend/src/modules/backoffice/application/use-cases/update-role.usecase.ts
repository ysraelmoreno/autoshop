import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { IRoleRepository } from '../../../auth/domain/repositories/role.repository.interface';
import { RoleAggregate } from '../../../auth/domain/aggregates/role.aggregate';
import { Permission } from '../../../auth/domain/value-objects/permission.vo';
import type { IUpdateRoleUseCase } from '../ports/in/update-role.usecase.port';
import type { UpdateRoleDto } from '../dto/update-role.dto';
import { ROLE_REPOSITORY } from '../../../auth/application/constants';

@Injectable()
export class UpdateRoleUseCase implements IUpdateRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(
    tenantId: string,
    roleId: string,
    dto: UpdateRoleDto,
  ): Promise<RoleAggregate> {
    const existing = await this.roleRepository.findById(tenantId, roleId);
    if (!existing) {
      throw new NotFoundException(`Role ${roleId} not found`);
    }

    const updatedRole = RoleAggregate.create({
      id: existing.id,
      tenantId,
      version: existing.version + 1,
      name: (dto.name as any) ?? existing.name,
      permissions: dto.permissions
        ? dto.permissions.map((s) => Permission.fromString(s))
        : existing.permissions,
      branchId: existing.branchId,
      departmentId: existing.departmentId,
    });

    await this.roleRepository.save(tenantId, updatedRole);
    return updatedRole;
  }
}
