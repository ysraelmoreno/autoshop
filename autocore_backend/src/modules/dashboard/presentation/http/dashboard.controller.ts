import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import {
  GET_DASHBOARD_KPIS_USE_CASE,
  GET_REVENUE_HISTORY_USE_CASE,
  GET_ORDERS_HISTORY_USE_CASE,
  GET_ORDER_STATUS_DISTRIBUTION_USE_CASE,
} from '../../application/constants';
import type { IGetDashboardKpisUseCase } from '../../application/ports/in/get-dashboard-kpis.usecase.port';
import type { IGetRevenueHistoryUseCase } from '../../application/ports/in/get-revenue-history.usecase.port';
import type { IGetOrdersHistoryUseCase } from '../../application/ports/in/get-orders-history.usecase.port';
import type { IGetOrderStatusDistributionUseCase } from '../../application/ports/in/get-order-status-distribution.usecase.port';
import { JwtAuthGuard } from '@modules/auth/infrastructure/guards/jwt-auth.guard';
import { AuthorizationGuard } from '@modules/auth/infrastructure/guards/authorization.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, AuthorizationGuard)
export class DashboardController {
  constructor(
    @Inject(GET_DASHBOARD_KPIS_USE_CASE)
    private readonly getKpis: IGetDashboardKpisUseCase,
    @Inject(GET_REVENUE_HISTORY_USE_CASE)
    private readonly getRevenueHistory: IGetRevenueHistoryUseCase,
    @Inject(GET_ORDERS_HISTORY_USE_CASE)
    private readonly getOrdersHistory: IGetOrdersHistoryUseCase,
    @Inject(GET_ORDER_STATUS_DISTRIBUTION_USE_CASE)
    private readonly getOrderStatusDistribution: IGetOrderStatusDistributionUseCase,
  ) {}

  @Get('kpis')
  async kpis() {
    return this.getKpis.execute();
  }

  @Get('revenue-history')
  async revenueHistory() {
    return this.getRevenueHistory.execute();
  }

  @Get('orders-history')
  async ordersHistory() {
    return this.getOrdersHistory.execute();
  }

  @Get('order-status-distribution')
  async orderStatusDistribution() {
    return this.getOrderStatusDistribution.execute();
  }
}
