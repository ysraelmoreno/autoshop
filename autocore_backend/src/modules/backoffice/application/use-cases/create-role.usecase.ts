import {
  BadRequestException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { IRoleRepository } from '../../../auth/domain/repositories/role.repository.interface';
import { RoleAggregate } from '../../../auth/domain/aggregates/role.aggregate';
import { Permission } from '../../../auth/domain/value-objects/permission.vo';
import { isRoleName } from '../../../auth/domain/value-objects/role-name.vo';
import type { ICreateRoleUseCase } from '../ports/in/create-role.usecase.port';
import type { CreateRoleDto } from '../dto/create-role.dto';
import { ROLE_REPOSITORY } from '../../../auth/application/constants';

@Injectable()
export class CreateRoleUseCase implements ICreateRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(tenantId: string, dto: CreateRoleDto): Promise<RoleAggregate> {
    if (!dto.name?.trim()) {
      throw new BadRequestException('Role name is required');
    }

    const existing = await this.roleRepository.findByName(
      tenantId,
      dto.name,
    );
    if (existing) {
      throw new BadRequestException(
        `Role "${dto.name}" already exists in this tenant`,
      );
    }

    const name = isRoleName(dto.name) ? dto.name : dto.name;
    const permissions = (dto.permissions ?? []).map((s) =>
      Permission.fromString(s),
    );

    const role = RoleAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      name: name as any,
      permissions,
    });

    await this.roleRepository.save(tenantId, role);
    return role;
  }
}
