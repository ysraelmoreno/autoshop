import { Injectable } from '@nestjs/common';
import { TenantMembership } from '../../domain/entities/tenant-membership.entity';
import type { ITenantMembershipRepository } from '../../domain/repositories/tenant-membership.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaTenantMembershipRepository
  implements ITenantMembershipRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async findByUserAndTenant(
    userId: string,
    tenantId: string,
  ): Promise<TenantMembership | null> {
    const row = await this.prisma.tenantMembership.findUnique({
      where: { userId_tenantId: { userId, tenantId } },
    });
    return row ? toEntity(row) : null;
  }

  async findAllByUser(userId: string): Promise<TenantMembership[]> {
    const rows = await this.prisma.tenantMembership.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map(toEntity);
  }

  async save(tenantId: string, membership: TenantMembership): Promise<void> {
    await this.prisma.tenantMembership.upsert({
      where: { id: membership.id },
      create: {
        id: membership.id,
        userId: membership.userId,
        tenantId,
        version: membership.version,
        roleId: membership.roleId,
        branchId: membership.branchId,
        departmentId: membership.departmentId,
      },
      update: {
        version: membership.version,
        roleId: membership.roleId,
        branchId: membership.branchId,
        departmentId: membership.departmentId,
      },
    });
  }
}

function toEntity(row: {
  id: string;
  userId: string;
  tenantId: string;
  version: number;
  roleId: string;
  branchId: string | null;
  departmentId: string | null;
}): TenantMembership {
  return TenantMembership.create({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    userId: row.userId,
    roleId: row.roleId,
    branchId: row.branchId,
    departmentId: row.departmentId,
  });
}
