import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IFinancialEntryRepository } from '../../domain/repositories/financial-entry.repository.interface';
import { toFinancialEntryResponse } from '../mappers/financial-entry.mapper';
import { FINANCIAL_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class CancelEntryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(FINANCIAL_ENTRY_REPOSITORY)
    private readonly repository: IFinancialEntryRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const entry = await this.repository.findById(tenantId, id);
    if (!entry) throw new Error('Financial entry not found');

    const cancelled = entry.cancel();
    await this.repository.save(tenantId, cancelled);
    return toFinancialEntryResponse(cancelled);
  }
}
