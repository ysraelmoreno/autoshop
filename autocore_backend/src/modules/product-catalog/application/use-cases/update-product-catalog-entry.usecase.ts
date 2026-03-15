import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IProductCatalogEntryRepository } from '../../domain/repositories/product-catalog-entry.repository.interface';
import type { UpdateProductCatalogEntryDto } from '../dto/update-product-catalog-entry.dto';
import type { IUpdateProductCatalogEntryUseCase } from '../ports/in/update-product-catalog-entry.usecase.port';
import { toProductCatalogEntryResponse } from '../mappers/product-catalog-entry.mapper';
import { PRODUCT_CATALOG_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class UpdateProductCatalogEntryUseCase implements IUpdateProductCatalogEntryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(PRODUCT_CATALOG_ENTRY_REPOSITORY)
    private readonly repository: IProductCatalogEntryRepository,
  ) {}

  async execute(id: string, dto: UpdateProductCatalogEntryDto) {
    const tenantId = this.tenantContext.getTenantId();
    const entry = await this.repository.findById(tenantId, id);
    if (!entry) return null;
    const updated = entry.update(dto);
    await this.repository.save(tenantId, updated);
    return toProductCatalogEntryResponse(updated);
  }
}
