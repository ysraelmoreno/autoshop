import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { ProductCatalogEntryAggregate } from '../../domain/aggregates/product-catalog-entry.aggregate';
import type { IProductCatalogEntryRepository } from '../../domain/repositories/product-catalog-entry.repository.interface';
import type { CreateProductCatalogEntryDto } from '../dto/create-product-catalog-entry.dto';
import type { ICreateProductCatalogEntryUseCase } from '../ports/in/create-product-catalog-entry.usecase.port';
import { toProductCatalogEntryResponse } from '../mappers/product-catalog-entry.mapper';
import { PRODUCT_CATALOG_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class CreateProductCatalogEntryUseCase implements ICreateProductCatalogEntryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(PRODUCT_CATALOG_ENTRY_REPOSITORY)
    private readonly repository: IProductCatalogEntryRepository,
  ) {}

  async execute(dto: CreateProductCatalogEntryDto) {
    const tenantId = this.tenantContext.getTenantId();
    const entry = ProductCatalogEntryAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      name: dto.name,
      description: dto.description ?? null,
      sku: dto.sku ?? null,
      defaultPrice: dto.defaultPrice,
      category: dto.category ?? null,
      brand: dto.brand ?? null,
    });
    await this.repository.save(tenantId, entry);
    return toProductCatalogEntryResponse(entry);
  }
}
