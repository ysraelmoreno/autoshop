import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  TENANT_CONTEXT,
  type ITenantContext,
} from '../../../../shared/domain/tenant-context.interface';
import type { IGetOrderStatusDistributionUseCase } from '../ports/in/get-order-status-distribution.usecase.port';
import type { OrderStatusDistributionDto } from '../dto/order-status-distribution.dto';

@Injectable()
export class GetOrderStatusDistributionUseCase implements IGetOrderStatusDistributionUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    private readonly prisma: PrismaService,
  ) {}

  async execute(): Promise<OrderStatusDistributionDto> {
    const tenantId = this.tenantContext.getTenantId();

    const groups = await this.prisma.serviceOrder.groupBy({
      by: ['status'],
      where: { tenantId },
      _count: { id: true },
    });

    return groups.map((g) => ({
      status: g.status,
      count: g._count.id,
    }));
  }
}
