import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IFinancialEntryRepository } from '../../domain/repositories/financial-entry.repository.interface';
import type { MonthlyBalanceDto } from '../dto/monthly-balance.dto';
import { FINANCIAL_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class GetMonthlyBalanceUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(FINANCIAL_ENTRY_REPOSITORY)
    private readonly repository: IFinancialEntryRepository,
  ) {}

  async execute(): Promise<MonthlyBalanceDto> {
    const tenantId = this.tenantContext.getTenantId();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const totals = await this.repository.getBalanceTotals(
      tenantId,
      startOfMonth,
      endOfMonth,
    );

    return {
      totalRevenue: totals.totalRevenue,
      totalExpenses: totals.totalExpenses,
      profit: totals.totalRevenue - totals.totalExpenses,
      pendingReceivables: totals.pendingReceivables,
      pendingPayables: totals.pendingPayables,
    };
  }
}
