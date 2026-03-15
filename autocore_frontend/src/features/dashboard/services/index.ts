import { api } from "../../../lib/api";
import type {
  DashboardKpis,
  OrdersHistory,
  OrderStatusDistribution,
  RevenueHistory,
  ServiceOrderSummary,
} from "../types";

export const dashboardService = {
  getKpis: () => api.get<DashboardKpis>("/dashboard/kpis"),
  getRevenueHistory: () =>
    api.get<RevenueHistory>("/dashboard/revenue-history"),
  getOrdersHistory: () =>
    api.get<OrdersHistory>("/dashboard/orders-history"),
  getOrderStatusDistribution: () =>
    api.get<OrderStatusDistribution>("/dashboard/order-status-distribution"),
  getLastOrders: (limit = 5) =>
    api.get<ServiceOrderSummary[]>(`/service-orders?limit=${limit}`),
};
