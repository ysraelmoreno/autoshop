import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { ServiceCatalogEntryAggregate } from '../../domain/aggregates/service-catalog-entry.aggregate';
import type { IServiceCatalogEntryRepository } from '../../domain/repositories/service-catalog-entry.repository.interface';
import type { CreateServiceCatalogEntryDto } from '../dto/create-service-catalog-entry.dto';
import type { ICreateServiceCatalogEntryUseCase } from '../ports/in/create-service-catalog-entry.usecase.port';
import { toServiceCatalogEntryResponse } from '../mappers/service-catalog-entry.mapper';
import { SERVICE_CATALOG_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class CreateServiceCatalogEntryUseCase implements ICreateServiceCatalogEntryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_CATALOG_ENTRY_REPOSITORY)
    private readonly repository: IServiceCatalogEntryRepository,
  ) {}

  async execute(dto: CreateServiceCatalogEntryDto) {
    const tenantId = this.tenantContext.getTenantId();
    const entry = ServiceCatalogEntryAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      name: dto.name,
      description: dto.description ?? null,
      defaultPrice: dto.defaultPrice,
      category: dto.category ?? null,
      estimatedMinutes: dto.estimatedMinutes ?? null,
    });
    await this.repository.save(tenantId, entry);
    return toServiceCatalogEntryResponse(entry);
  }
}
