import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { FinancialEntryAggregate } from '../../domain/aggregates/financial-entry.aggregate';
import type { IFinancialEntryRepository } from '../../domain/repositories/financial-entry.repository.interface';
import type { IServiceOrderQueryPort } from '../ports/out/service-order-query.port';
import { toFinancialEntryResponse } from '../mappers/financial-entry.mapper';
import {
  FINANCIAL_ENTRY_REPOSITORY,
  SERVICE_ORDER_QUERY_PORT,
} from '../constants';

@Injectable()
export class GenerateEntryFromServiceOrderUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(FINANCIAL_ENTRY_REPOSITORY)
    private readonly repository: IFinancialEntryRepository,
    @Inject(SERVICE_ORDER_QUERY_PORT)
    private readonly soQuery: IServiceOrderQueryPort,
  ) {}

  async execute(serviceOrderId: string) {
    const tenantId = this.tenantContext.getTenantId();

    const existing = await this.repository.findByServiceOrderId(
      tenantId,
      serviceOrderId,
    );
    if (existing) {
      throw new Error(
        'Financial entry already exists for this service order',
      );
    }

    const so = await this.soQuery.getServiceOrderSummary(
      tenantId,
      serviceOrderId,
    );
    if (!so) {
      throw new Error('Service order not found');
    }
    if (so.total <= 0) {
      throw new Error('Service order has no billable amount');
    }

    const entry = FinancialEntryAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      type: 'REVENUE',
      category: 'SERVICE',
      description: `Ordem de Serviço ${so.code}`,
      amount: so.total,
      dueDate: new Date(),
      serviceOrderId: so.id,
    });

    await this.repository.save(tenantId, entry);
    return toFinancialEntryResponse(entry);
  }
}
