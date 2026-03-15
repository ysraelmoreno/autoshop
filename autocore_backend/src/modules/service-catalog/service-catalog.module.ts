import { Module } from '@nestjs/common';
import {
  CREATE_SERVICE_CATALOG_ENTRY_USE_CASE,
  DEACTIVATE_SERVICE_CATALOG_ENTRY_USE_CASE,
  GET_SERVICE_CATALOG_ENTRY_USE_CASE,
  LIST_SERVICE_CATALOG_ENTRIES_USE_CASE,
  SERVICE_CATALOG_ENTRY_REPOSITORY,
  UPDATE_SERVICE_CATALOG_ENTRY_USE_CASE,
} from './application/constants';
import { CreateServiceCatalogEntryUseCase } from './application/use-cases/create-service-catalog-entry.usecase';
import { DeactivateServiceCatalogEntryUseCase } from './application/use-cases/deactivate-service-catalog-entry.usecase';
import { GetServiceCatalogEntryUseCase } from './application/use-cases/get-service-catalog-entry.usecase';
import { ListServiceCatalogEntriesUseCase } from './application/use-cases/list-service-catalog-entries.usecase';
import { UpdateServiceCatalogEntryUseCase } from './application/use-cases/update-service-catalog-entry.usecase';
import { PrismaServiceCatalogEntryRepository } from './infrastructure/persistence/prisma-service-catalog-entry.repository';
import { ServiceCatalogController } from './presentation/http/service-catalog.controller';

@Module({
  controllers: [ServiceCatalogController],
  providers: [
    {
      provide: SERVICE_CATALOG_ENTRY_REPOSITORY,
      useClass: PrismaServiceCatalogEntryRepository,
    },
    {
      provide: CREATE_SERVICE_CATALOG_ENTRY_USE_CASE,
      useClass: CreateServiceCatalogEntryUseCase,
    },
    {
      provide: GET_SERVICE_CATALOG_ENTRY_USE_CASE,
      useClass: GetServiceCatalogEntryUseCase,
    },
    {
      provide: LIST_SERVICE_CATALOG_ENTRIES_USE_CASE,
      useClass: ListServiceCatalogEntriesUseCase,
    },
    {
      provide: UPDATE_SERVICE_CATALOG_ENTRY_USE_CASE,
      useClass: UpdateServiceCatalogEntryUseCase,
    },
    {
      provide: DEACTIVATE_SERVICE_CATALOG_ENTRY_USE_CASE,
      useClass: DeactivateServiceCatalogEntryUseCase,
    },
  ],
})
export class ServiceCatalogModule {}
