import type { FinancialEntryAggregate } from '../../domain/aggregates/financial-entry.aggregate';
import type {
  BalanceTotals,
  CashFlowRow,
  FinancialEntryListOptions,
  IFinancialEntryRepository,
} from '../../domain/repositories/financial-entry.repository.interface';

export class InMemoryFinancialEntryRepository
  implements IFinancialEntryRepository
{
  private readonly store = new Map<string, FinancialEntryAggregate>();

  async findById(
    tenantId: string,
    id: string,
  ): Promise<FinancialEntryAggregate | null> {
    const entry = this.store.get(id);
    return entry && entry.tenantId === tenantId ? entry : null;
  }

  async findByServiceOrderId(
    tenantId: string,
    serviceOrderId: string,
  ): Promise<FinancialEntryAggregate | null> {
    for (const entry of this.store.values()) {
      if (
        entry.tenantId === tenantId &&
        entry.serviceOrderId === serviceOrderId
      )
        return entry;
    }
    return null;
  }

  async list(
    tenantId: string,
    options?: FinancialEntryListOptions,
  ): Promise<FinancialEntryAggregate[]> {
    let result = [...this.store.values()].filter(
      (e) => e.tenantId === tenantId,
    );
    if (options?.type) result = result.filter((e) => e.type === options.type);
    if (options?.status)
      result = result.filter((e) => e.status === options.status);
    if (options?.category)
      result = result.filter((e) => e.category === options.category);
    if (options?.departmentId)
      result = result.filter((e) => e.departmentId === options.departmentId);
    if (options?.dateFrom)
      result = result.filter((e) => e.dueDate >= options.dateFrom!);
    if (options?.dateTo)
      result = result.filter((e) => e.dueDate < options.dateTo!);
    result.sort((a, b) => b.dueDate.getTime() - a.dueDate.getTime());
    if (options?.limit) result = result.slice(0, options.limit);
    return result;
  }

  async save(
    _tenantId: string,
    entry: FinancialEntryAggregate,
  ): Promise<void> {
    this.store.set(entry.id, entry);
  }

  async getCashFlow(
    tenantId: string,
    from: Date,
    to: Date,
  ): Promise<CashFlowRow[]> {
    const map = new Map<string, { revenue: number; expense: number }>();
    for (const e of this.store.values()) {
      if (
        e.tenantId !== tenantId ||
        e.status !== 'PAID' ||
        !e.paidAt ||
        e.paidAt < from ||
        e.paidAt >= to
      )
        continue;
      const dateKey = e.paidAt.toISOString().slice(0, 10);
      const row = map.get(dateKey) ?? { revenue: 0, expense: 0 };
      if (e.type === 'REVENUE') row.revenue += e.amount;
      else row.expense += e.amount;
      map.set(dateKey, row);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, { revenue, expense }]) => ({ date, revenue, expense }));
  }

  async getBalanceTotals(
    tenantId: string,
    from: Date,
    to: Date,
  ): Promise<BalanceTotals> {
    let totalRevenue = 0;
    let totalExpenses = 0;
    let pendingReceivables = 0;
    let pendingPayables = 0;
    for (const e of this.store.values()) {
      if (
        e.tenantId !== tenantId ||
        e.status === 'CANCELLED' ||
        e.dueDate < from ||
        e.dueDate >= to
      )
        continue;
      if (e.type === 'REVENUE') {
        if (e.status === 'PAID') totalRevenue += e.amount;
        else pendingReceivables += e.amount;
      } else {
        if (e.status === 'PAID') totalExpenses += e.amount;
        else pendingPayables += e.amount;
      }
    }
    return { totalRevenue, totalExpenses, pendingReceivables, pendingPayables };
  }
}
