import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IFinancialEntryRepository } from '../../domain/repositories/financial-entry.repository.interface';
import type { CashFlowSummaryDto } from '../dto/cash-flow-summary.dto';
import { FINANCIAL_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class GetCashFlowSummaryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(FINANCIAL_ENTRY_REPOSITORY)
    private readonly repository: IFinancialEntryRepository,
  ) {}

  async execute(from?: string, to?: string): Promise<CashFlowSummaryDto> {
    const tenantId = this.tenantContext.getTenantId();

    const now = new Date();
    const defaultFrom = new Date(now.getFullYear(), now.getMonth(), 1);
    const defaultTo = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const rows = await this.repository.getCashFlow(
      tenantId,
      from ? new Date(from) : defaultFrom,
      to ? new Date(to) : defaultTo,
    );

    let totalRevenue = 0;
    let totalExpenses = 0;
    for (const row of rows) {
      totalRevenue += row.revenue;
      totalExpenses += row.expense;
    }

    return {
      dataPoints: rows,
      totalRevenue,
      totalExpenses,
    };
  }
}
