import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { FinancialEntryAggregate } from '../../domain/aggregates/financial-entry.aggregate';
import type { IFinancialEntryRepository } from '../../domain/repositories/financial-entry.repository.interface';
import type { CreateFinancialEntryDto } from '../dto/create-financial-entry.dto';
import type { ICreateFinancialEntryUseCase } from '../ports/in/create-financial-entry.usecase.port';
import { toFinancialEntryResponse } from '../mappers/financial-entry.mapper';
import { FINANCIAL_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class CreateFinancialEntryUseCase
  implements ICreateFinancialEntryUseCase
{
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(FINANCIAL_ENTRY_REPOSITORY)
    private readonly repository: IFinancialEntryRepository,
  ) {}

  async execute(dto: CreateFinancialEntryDto) {
    const tenantId = this.tenantContext.getTenantId();

    const entry = FinancialEntryAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      type: dto.type,
      category: dto.category,
      description: dto.description,
      amount: dto.amount,
      dueDate: new Date(dto.dueDate),
      serviceOrderId: dto.serviceOrderId,
      departmentId: dto.departmentId,
      branchId: dto.branchId,
      notes: dto.notes,
    });

    await this.repository.save(tenantId, entry);
    return toFinancialEntryResponse(entry);
  }
}
