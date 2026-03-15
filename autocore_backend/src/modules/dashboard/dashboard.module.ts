import { Module } from '@nestjs/common';
import {
  GET_DASHBOARD_KPIS_USE_CASE,
  GET_REVENUE_HISTORY_USE_CASE,
  GET_ORDERS_HISTORY_USE_CASE,
  GET_ORDER_STATUS_DISTRIBUTION_USE_CASE,
} from './application/constants';
import { GetDashboardKpisUseCase } from './application/use-cases/get-dashboard-kpis.usecase';
import { GetRevenueHistoryUseCase } from './application/use-cases/get-revenue-history.usecase';
import { GetOrdersHistoryUseCase } from './application/use-cases/get-orders-history.usecase';
import { GetOrderStatusDistributionUseCase } from './application/use-cases/get-order-status-distribution.usecase';
import { DashboardController } from './presentation/http/dashboard.controller';
import { AuthModule } from '@modules/auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [DashboardController],
  providers: [
    {
      provide: GET_DASHBOARD_KPIS_USE_CASE,
      useClass: GetDashboardKpisUseCase,
    },
    {
      provide: GET_REVENUE_HISTORY_USE_CASE,
      useClass: GetRevenueHistoryUseCase,
    },
    {
      provide: GET_ORDERS_HISTORY_USE_CASE,
      useClass: GetOrdersHistoryUseCase,
    },
    {
      provide: GET_ORDER_STATUS_DISTRIBUTION_USE_CASE,
      useClass: GetOrderStatusDistributionUseCase,
    },
  ],
})
export class DashboardModule {}
