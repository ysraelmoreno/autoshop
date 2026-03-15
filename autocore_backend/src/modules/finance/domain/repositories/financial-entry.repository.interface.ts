import type { FinancialEntryAggregate } from '../aggregates/financial-entry.aggregate';

export interface FinancialEntryListOptions {
  type?: string;
  status?: string;
  category?: string;
  departmentId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
}

export interface CashFlowRow {
  date: string;
  revenue: number;
  expense: number;
}

export interface BalanceTotals {
  totalRevenue: number;
  totalExpenses: number;
  pendingReceivables: number;
  pendingPayables: number;
}

export interface IFinancialEntryRepository {
  findById(
    tenantId: string,
    id: string,
  ): Promise<FinancialEntryAggregate | null>;

  findByServiceOrderId(
    tenantId: string,
    serviceOrderId: string,
  ): Promise<FinancialEntryAggregate | null>;

  list(
    tenantId: string,
    options?: FinancialEntryListOptions,
  ): Promise<FinancialEntryAggregate[]>;

  save(tenantId: string, entry: FinancialEntryAggregate): Promise<void>;

  getCashFlow(
    tenantId: string,
    from: Date,
    to: Date,
  ): Promise<CashFlowRow[]>;

  getBalanceTotals(
    tenantId: string,
    from: Date,
    to: Date,
  ): Promise<BalanceTotals>;
}
