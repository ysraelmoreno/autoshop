import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IFinancialEntryRepository } from '../../domain/repositories/financial-entry.repository.interface';
import type {
  IListFinancialEntriesUseCase,
  ListFinancialEntriesOptions,
} from '../ports/in/list-financial-entries.usecase.port';
import { toFinancialEntryResponse } from '../mappers/financial-entry.mapper';
import { FINANCIAL_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class ListFinancialEntriesUseCase
  implements IListFinancialEntriesUseCase
{
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(FINANCIAL_ENTRY_REPOSITORY)
    private readonly repository: IFinancialEntryRepository,
  ) {}

  async execute(options?: ListFinancialEntriesOptions) {
    const tenantId = this.tenantContext.getTenantId();
    const entries = await this.repository.list(tenantId, {
      type: options?.type,
      status: options?.status,
      category: options?.category,
      departmentId: options?.departmentId,
      dateFrom: options?.dateFrom ? new Date(options.dateFrom) : undefined,
      dateTo: options?.dateTo ? new Date(options.dateTo) : undefined,
      limit: options?.limit,
    });
    return entries.map(toFinancialEntryResponse);
  }
}
