export interface KpiItem {
  value: number;
  previousValue: number;
  changePercent: number;
}

export interface DashboardKpis {
  vehiclesInStock: KpiItem;
  activeServiceOrders: KpiItem;
  monthlyRevenue: KpiItem;
  completedToday: KpiItem;
}

export interface RevenueMonth {
  month: string;
  revenue: number;
}

export type RevenueHistory = RevenueMonth[];

export interface OrdersMonth {
  month: string;
  opened: number;
  completed: number;
}

export type OrdersHistory = OrdersMonth[];

export interface OrderStatusItem {
  status: string;
  count: number;
}

export type OrderStatusDistribution = OrderStatusItem[];

export type ServiceOrderStatus =
  | "DRAFT"
  | "APPROVED"
  | "IN_PROGRESS"
  | "DONE"
  | "CANCELLED";

export interface ServiceOrderFinancial {
  subtotal: number;
  discount: number;
  total: number;
}

export interface ServiceOrderSummary {
  id: string;
  code: string;
  clientId: string;
  vehicleId: string;
  assignedEmployeeId: string | null;
  createdByEmployeeId: string | null;
  branchId: string | null;
  status: ServiceOrderStatus;
  complaint: string | null;
  financial: ServiceOrderFinancial;
  createdAt: string;
  version: number;
}
