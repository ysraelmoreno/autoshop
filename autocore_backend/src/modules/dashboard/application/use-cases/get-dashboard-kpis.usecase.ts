import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  TENANT_CONTEXT,
  type ITenantContext,
} from '../../../../shared/domain/tenant-context.interface';
import type { IGetDashboardKpisUseCase } from '../ports/in/get-dashboard-kpis.usecase.port';
import type {
  DashboardKpisDto,
  KpiItemDto,
} from '../dto/dashboard-kpis.dto';

function changePercent(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function kpi(current: number, previous: number): KpiItemDto {
  return {
    value: current,
    previousValue: previous,
    changePercent: changePercent(current, previous),
  };
}

@Injectable()
export class GetDashboardKpisUseCase implements IGetDashboardKpisUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    private readonly prisma: PrismaService,
  ) {}

  async execute(): Promise<DashboardKpisDto> {
    const tenantId = this.tenantContext.getTenantId();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const startOfYesterday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 1,
    );

    const [
      vehiclesCurrent,
      vehiclesPrev,
      activeOrders,
      prevActiveOrders,
      revenueCurrentRaw,
      revenuePrevRaw,
      completedTodayCount,
      completedYesterdayCount,
    ] = await Promise.all([
      this.prisma.vehicle.count({
        where: { tenantId, status: 'AVAILABLE' },
      }),
      this.prisma.vehicle.count({
        where: {
          tenantId,
          status: 'AVAILABLE',
          createdAt: { lt: startOfMonth },
        },
      }),

      this.prisma.serviceOrder.count({
        where: { tenantId, status: { in: ['DRAFT', 'APPROVED', 'IN_PROGRESS'] } },
      }),
      this.prisma.serviceOrder.count({
        where: {
          tenantId,
          status: { in: ['DRAFT', 'APPROVED', 'IN_PROGRESS'] },
          createdAt: { lt: startOfMonth },
        },
      }),

      this.prisma.serviceOrderItem.aggregate({
        _sum: { unitPrice: true, quantity: true },
        where: {
          serviceOrder: {
            tenantId,
            status: 'DONE',
            createdAt: { gte: startOfMonth },
          },
        },
      }),
      this.prisma.serviceOrderItem.aggregate({
        _sum: { unitPrice: true, quantity: true },
        where: {
          serviceOrder: {
            tenantId,
            status: 'DONE',
            createdAt: { gte: startOfPrevMonth, lt: startOfMonth },
          },
        },
      }),

      this.prisma.serviceOrder.count({
        where: {
          tenantId,
          status: 'DONE',
          updatedAt: { gte: startOfToday },
        },
      }),
      this.prisma.serviceOrder.count({
        where: {
          tenantId,
          status: 'DONE',
          updatedAt: { gte: startOfYesterday, lt: startOfToday },
        },
      }),
    ]);

    const revenueCurrent = await this.computeRevenue(tenantId, startOfMonth);
    const revenuePrev = await this.computeRevenue(
      tenantId,
      startOfPrevMonth,
      startOfMonth,
    );

    return {
      vehiclesInStock: kpi(vehiclesCurrent, vehiclesPrev),
      activeServiceOrders: kpi(activeOrders, prevActiveOrders),
      monthlyRevenue: kpi(revenueCurrent, revenuePrev),
      completedToday: kpi(completedTodayCount, completedYesterdayCount),
    };
  }

  private async computeRevenue(
    tenantId: string,
    from: Date,
    to?: Date,
  ): Promise<number> {
    const where: Record<string, unknown> = {
      serviceOrder: {
        tenantId,
        status: 'DONE',
        createdAt: to ? { gte: from, lt: to } : { gte: from },
      },
    };

    const items = await this.prisma.serviceOrderItem.findMany({
      where,
      select: { unitPrice: true, quantity: true },
    });

    return items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
  }
}
