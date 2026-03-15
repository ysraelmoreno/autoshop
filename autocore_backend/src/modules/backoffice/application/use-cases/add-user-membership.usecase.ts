import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IAddUserMembershipUseCase } from '../ports/in/add-user-membership.usecase.port';
import type { AddMembershipDto } from '../dto/add-membership.dto';
import type { UserMembershipDetailDto } from '../dto/user-detail-response.dto';

@Injectable()
export class AddUserMembershipUseCase implements IAddUserMembershipUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(
    userId: string,
    dto: AddMembershipDto,
  ): Promise<UserMembershipDetailDto> {
    const [user, tenant, role] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.tenant.findUnique({ where: { id: dto.tenantId } }),
      this.prisma.role.findUnique({ where: { id: dto.roleId } }),
    ]);

    if (!user) throw new Error('User not found');
    if (!tenant) throw new Error('Tenant not found');
    if (!role) throw new Error('Role not found');
    if (role.tenantId !== dto.tenantId) {
      throw new Error('Role does not belong to the specified tenant');
    }

    const existing = await this.prisma.tenantMembership.findUnique({
      where: { userId_tenantId: { userId, tenantId: dto.tenantId } },
    });
    if (existing) {
      throw new Error('User is already a member of this tenant');
    }

    const id = randomUUID();
    const membership = await this.prisma.tenantMembership.create({
      data: {
        id,
        userId,
        tenantId: dto.tenantId,
        version: 1,
        roleId: dto.roleId,
        branchId: dto.branchId ?? null,
        departmentId: dto.departmentId ?? null,
      },
    });

    return {
      id: membership.id,
      tenantId: membership.tenantId,
      tenantTradeName: tenant.tradeName,
      roleId: membership.roleId,
      roleName: role.name,
      branchId: membership.branchId,
      departmentId: membership.departmentId,
      createdAt: membership.createdAt.toISOString(),
    };
  }
}
