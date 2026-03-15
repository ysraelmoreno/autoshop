import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IProductCatalogEntryRepository } from '../../domain/repositories/product-catalog-entry.repository.interface';
import type { IDeactivateProductCatalogEntryUseCase } from '../ports/in/deactivate-product-catalog-entry.usecase.port';
import { toProductCatalogEntryResponse } from '../mappers/product-catalog-entry.mapper';
import { PRODUCT_CATALOG_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class DeactivateProductCatalogEntryUseCase implements IDeactivateProductCatalogEntryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(PRODUCT_CATALOG_ENTRY_REPOSITORY)
    private readonly repository: IProductCatalogEntryRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const entry = await this.repository.findById(tenantId, id);
    if (!entry) return null;
    const deactivated = entry.deactivate();
    await this.repository.save(tenantId, deactivated);
    return toProductCatalogEntryResponse(deactivated);
  }
}
