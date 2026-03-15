import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IProductCatalogEntryRepository } from '../../domain/repositories/product-catalog-entry.repository.interface';
import type { IListProductCatalogEntriesUseCase } from '../ports/in/list-product-catalog-entries.usecase.port';
import { toProductCatalogEntryResponse } from '../mappers/product-catalog-entry.mapper';
import { PRODUCT_CATALOG_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class ListProductCatalogEntriesUseCase implements IListProductCatalogEntriesUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(PRODUCT_CATALOG_ENTRY_REPOSITORY)
    private readonly repository: IProductCatalogEntryRepository,
  ) {}

  async execute() {
    const tenantId = this.tenantContext.getTenantId();
    const entries = await this.repository.list(tenantId);
    return entries.map(toProductCatalogEntryResponse);
  }
}
