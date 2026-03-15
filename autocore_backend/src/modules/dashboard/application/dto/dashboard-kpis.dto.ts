export interface KpiItemDto {
  value: number;
  previousValue: number;
  changePercent: number;
}

export interface DashboardKpisDto {
  vehiclesInStock: KpiItemDto;
  activeServiceOrders: KpiItemDto;
  monthlyRevenue: KpiItemDto;
  completedToday: KpiItemDto;
}
