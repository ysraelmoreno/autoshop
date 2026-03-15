import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IServiceCatalogEntryRepository } from '../../domain/repositories/service-catalog-entry.repository.interface';
import type { IListServiceCatalogEntriesUseCase } from '../ports/in/list-service-catalog-entries.usecase.port';
import { toServiceCatalogEntryResponse } from '../mappers/service-catalog-entry.mapper';
import { SERVICE_CATALOG_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class ListServiceCatalogEntriesUseCase implements IListServiceCatalogEntriesUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_CATALOG_ENTRY_REPOSITORY)
    private readonly repository: IServiceCatalogEntryRepository,
  ) {}

  async execute() {
    const tenantId = this.tenantContext.getTenantId();
    const entries = await this.repository.list(tenantId);
    return entries.map(toServiceCatalogEntryResponse);
  }
}
