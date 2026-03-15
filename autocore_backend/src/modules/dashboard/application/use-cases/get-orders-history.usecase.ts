import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  TENANT_CONTEXT,
  type ITenantContext,
} from '../../../../shared/domain/tenant-context.interface';
import type { IGetOrdersHistoryUseCase } from '../ports/in/get-orders-history.usecase.port';
import type { OrdersHistoryDto } from '../dto/orders-history.dto';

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
export class GetOrdersHistoryUseCase implements IGetOrdersHistoryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    private readonly prisma: PrismaService,
  ) {}

  async execute(): Promise<OrdersHistoryDto> {
    const tenantId = this.tenantContext.getTenantId();
    const now = new Date();
    const months = 6;

    const results: OrdersHistoryDto = [];

    for (let i = months - 1; i >= 0; i--) {
      const ref = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const from = new Date(ref.getFullYear(), ref.getMonth(), 1);
      const to = new Date(ref.getFullYear(), ref.getMonth() + 1, 1);

      const [opened, completed] = await Promise.all([
        this.prisma.serviceOrder.count({
          where: {
            tenantId,
            createdAt: { gte: from, lt: to },
          },
        }),
        this.prisma.serviceOrder.count({
          where: {
            tenantId,
            status: 'DONE',
            createdAt: { gte: from, lt: to },
          },
        }),
      ]);

      results.push({
        month: SHORT_MONTHS[from.getMonth()],
        opened,
        completed,
      });
    }

    return results;
  }
}
