import { Module } from '@nestjs/common';
import {
  CREATE_PRODUCT_CATALOG_ENTRY_USE_CASE,
  DEACTIVATE_PRODUCT_CATALOG_ENTRY_USE_CASE,
  GET_PRODUCT_CATALOG_ENTRY_USE_CASE,
  LIST_PRODUCT_CATALOG_ENTRIES_USE_CASE,
  PRODUCT_CATALOG_ENTRY_REPOSITORY,
  UPDATE_PRODUCT_CATALOG_ENTRY_USE_CASE,
} from './application/constants';
import { CreateProductCatalogEntryUseCase } from './application/use-cases/create-product-catalog-entry.usecase';
import { DeactivateProductCatalogEntryUseCase } from './application/use-cases/deactivate-product-catalog-entry.usecase';
import { GetProductCatalogEntryUseCase } from './application/use-cases/get-product-catalog-entry.usecase';
import { ListProductCatalogEntriesUseCase } from './application/use-cases/list-product-catalog-entries.usecase';
import { UpdateProductCatalogEntryUseCase } from './application/use-cases/update-product-catalog-entry.usecase';
import { PrismaProductCatalogEntryRepository } from './infrastructure/persistence/prisma-product-catalog-entry.repository';
import { ProductCatalogController } from './presentation/http/product-catalog.controller';

@Module({
  controllers: [ProductCatalogController],
  providers: [
    {
      provide: PRODUCT_CATALOG_ENTRY_REPOSITORY,
      useClass: PrismaProductCatalogEntryRepository,
    },
    {
      provide: CREATE_PRODUCT_CATALOG_ENTRY_USE_CASE,
      useClass: CreateProductCatalogEntryUseCase,
    },
    {
      provide: GET_PRODUCT_CATALOG_ENTRY_USE_CASE,
      useClass: GetProductCatalogEntryUseCase,
    },
    {
      provide: LIST_PRODUCT_CATALOG_ENTRIES_USE_CASE,
      useClass: ListProductCatalogEntriesUseCase,
    },
    {
      provide: UPDATE_PRODUCT_CATALOG_ENTRY_USE_CASE,
      useClass: UpdateProductCatalogEntryUseCase,
    },
    {
      provide: DEACTIVATE_PRODUCT_CATALOG_ENTRY_USE_CASE,
      useClass: DeactivateProductCatalogEntryUseCase,
    },
  ],
})
export class ProductCatalogModule {}
