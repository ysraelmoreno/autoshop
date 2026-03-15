import { Inject, Injectable } from '@nestjs/common';
import type { ITenantRepository } from '../../domain/repositories/tenant.repository.interface';
import type { IListUserTenantsUseCase } from '../ports/in/list-user-tenants.usecase.port';
import type { TenantSummaryDto } from '../dto/tenant-response.dto';
import { toTenantSummary } from '../mappers/tenant.mapper';
import { TENANT_REPOSITORY } from '../constants';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class ListUserTenantsUseCase implements IListUserTenantsUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly repository: ITenantRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(userId: string): Promise<TenantSummaryDto[]> {
    const memberships = await this.prisma.tenantMembership.findMany({
      where: { userId },
      select: { tenantId: true },
    });

    if (memberships.length === 0) return [];

    const tenantIds = memberships.map((m) => m.tenantId);
    const tenants = await this.repository.findByIds(tenantIds);

    return tenants.map(toTenantSummary);
  }
}
