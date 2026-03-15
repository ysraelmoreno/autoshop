import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { UserAggregate } from '../../domain/aggregates/user.aggregate';
import { TenantMembership } from '../../domain/entities/tenant-membership.entity';
import type { IRoleRepository } from '../../domain/repositories/role.repository.interface';
import type { IUserRepository } from '../../domain/repositories/user.repository.interface';
import type { ITenantMembershipRepository } from '../../domain/repositories/tenant-membership.repository.interface';
import type { RegisterDto } from '../dto/register.dto';
import type { IRegisterUseCase } from '../ports/in/register.usecase.port';
import type { IPasswordHasher } from '../ports/out/password-hasher.interface';
import {
  PASSWORD_HASHER,
  ROLE_REPOSITORY,
  TENANT_MEMBERSHIP_REPOSITORY,
  USER_REPOSITORY,
} from '../constants';

@Injectable()
export class RegisterUseCase implements IRegisterUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(ROLE_REPOSITORY) private readonly roleRepository: IRoleRepository,
    @Inject(TENANT_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: ITenantMembershipRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(dto: RegisterDto): Promise<{ userId: string }> {
    let roleId = dto.roleId;

    if (!roleId) {
      const targetRoleName = dto.roleName ?? 'STAFF';
      const role = await this.roleRepository.findByName(
        dto.tenantId,
        targetRoleName,
        dto.departmentId,
      );
      roleId = role?.id;
    }

    if (!roleId) {
      throw new Error(
        `Role "${dto.roleName ?? 'STAFF'}" could not be found or created for tenant`,
      );
    }

    let user = await this.userRepository.findByEmail(dto.email);

    if (user) {
      const existingMembership =
        await this.membershipRepository.findByUserAndTenant(
          user.id,
          dto.tenantId,
        );
      if (existingMembership) {
        throw new Error('User already has membership in this tenant');
      }
    } else {
      const passwordHash = await this.passwordHasher.hash(dto.password);
      user = UserAggregate.create({
        id: randomUUID(),
        version: 1,
        email: dto.email,
        passwordHash,
      });
      await this.userRepository.save(user);
    }

    const membership = TenantMembership.create({
      id: randomUUID(),
      tenantId: dto.tenantId,
      version: 1,
      userId: user.id,
      roleId,
      branchId: dto.branchId ?? null,
      departmentId: dto.departmentId ?? null,
    });
    await this.membershipRepository.save(dto.tenantId, membership);

    return { userId: user.id };
  }
}
