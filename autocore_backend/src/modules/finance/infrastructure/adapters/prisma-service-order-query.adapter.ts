import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type {
  IServiceOrderQueryPort,
  ServiceOrderSummary,
} from '../../application/ports/out/service-order-query.port';

@Injectable()
export class PrismaServiceOrderQueryAdapter
  implements IServiceOrderQueryPort
{
  constructor(private readonly prisma: PrismaService) {}

  async getServiceOrderSummary(
    tenantId: string,
    serviceOrderId: string,
  ): Promise<ServiceOrderSummary | null> {
    const so = await this.prisma.serviceOrder.findFirst({
      where: { id: serviceOrderId, tenantId },
      include: { items: true },
    });
    if (!so) return null;

    const total = so.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );

    return {
      id: so.id,
      code: so.code,
      clientId: so.clientId,
      total,
    };
  }
}
