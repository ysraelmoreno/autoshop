import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IApprovalLimitResolver } from '../../application/ports/out/approval-limit-resolver.port';

const DEFAULT_MANAGER_LIMIT = 10000;

/**
 * Resolves approval limits by looking up the user's role within the tenant.
 * ADMIN  → null (unlimited)
 * MANAGER → configurable via MANAGER_APPROVAL_LIMIT env var (default R$10.000)
 * STAFF  → 0 (cannot approve; RBAC guard blocks before reaching here)
 */
const APPROVAL_LIMITS: Record<string, number | null> = {
  ADMIN: null,
  MANAGER: Number(process.env.MANAGER_APPROVAL_LIMIT) || DEFAULT_MANAGER_LIMIT,
  STAFF: 0,
};

@Injectable()
export class PrismaApprovalLimitResolver implements IApprovalLimitResolver {
  constructor(private readonly prisma: PrismaService) {}

  async getMaxApprovalAmount(
    tenantId: string,
    userId: string,
  ): Promise<number | null> {
    const membership = await this.prisma.tenantMembership.findFirst({
      where: { userId, tenantId },
      include: { role: { select: { name: true } } },
    });
    if (!membership) return 0;

    const roleName = membership.role.name;
    if (!(roleName in APPROVAL_LIMITS)) return 0;

    return APPROVAL_LIMITS[roleName];
  }
}
