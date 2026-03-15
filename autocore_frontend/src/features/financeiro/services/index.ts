import { api } from "../../../lib/api";
import type {
  CashFlowSummary,
  CreateFinancialEntryDto,
  FinancialEntrySummary,
  MonthlyBalance,
} from "../types";

export const financeService = {
  listEntries: (params?: {
    type?: string;
    status?: string;
    category?: string;
    departmentId?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.type) query.set("type", params.type);
    if (params?.status) query.set("status", params.status);
    if (params?.category) query.set("category", params.category);
    if (params?.departmentId)
      query.set("departmentId", params.departmentId);
    if (params?.dateFrom) query.set("dateFrom", params.dateFrom);
    if (params?.dateTo) query.set("dateTo", params.dateTo);
    if (params?.limit) query.set("limit", String(params.limit));
    const qs = query.toString();
    return api.get<FinancialEntrySummary[]>(
      `/finance/entries${qs ? `?${qs}` : ""}`,
    );
  },

  createEntry: (dto: CreateFinancialEntryDto) =>
    api.post<FinancialEntrySummary>("/finance/entries", dto),

  generateFromSO: (serviceOrderId: string) =>
    api.post<FinancialEntrySummary>(
      `/finance/entries/from-service-order/${serviceOrderId}`,
      {},
    ),

  markAsPaid: (id: string, paymentMethod: string) =>
    api.patch<FinancialEntrySummary>(`/finance/entries/${id}/pay`, {
      paymentMethod,
    }),

  cancelEntry: (id: string) =>
    api.patch<FinancialEntrySummary>(`/finance/entries/${id}/cancel`, {}),

  getCashFlow: (from?: string, to?: string) => {
    const query = new URLSearchParams();
    if (from) query.set("from", from);
    if (to) query.set("to", to);
    const qs = query.toString();
    return api.get<CashFlowSummary>(
      `/finance/summary/cash-flow${qs ? `?${qs}` : ""}`,
    );
  },

  getBalance: () => api.get<MonthlyBalance>("/finance/summary/balance"),
};
