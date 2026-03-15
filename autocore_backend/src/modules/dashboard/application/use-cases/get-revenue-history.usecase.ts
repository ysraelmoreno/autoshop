import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  TENANT_CONTEXT,
  type ITenantContext,
} from '../../../../shared/domain/tenant-context.interface';
import type { IGetRevenueHistoryUseCase } from '../ports/in/get-revenue-history.usecase.port';
import type { RevenueHistoryDto } from '../dto/revenue-history.dto';

const SHORT_MONTHS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

@Injectable()
export class GetRevenueHistoryUseCase implements IGetRevenueHistoryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    private readonly prisma: PrismaService,
  ) {}

  async execute(): Promise<RevenueHistoryDto> {
    const tenantId = this.tenantContext.getTenantId();
    const now = new Date();
    const months = 6;

    const results: RevenueHistoryDto = [];

    for (let i = months - 1; i >= 0; i--) {
      const year = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const from = new Date(year.getFullYear(), year.getMonth(), 1);
      const to = new Date(year.getFullYear(), year.getMonth() + 1, 1);

      const items = await this.prisma.serviceOrderItem.findMany({
        where: {
          serviceOrder: {
            tenantId,
            status: 'DONE',
            createdAt: { gte: from, lt: to },
          },
        },
        select: { unitPrice: true, quantity: true },
      });

      const revenue = items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      );

      results.push({
        month: SHORT_MONTHS[from.getMonth()],
        revenue,
      });
    }

    return results;
  }
}
