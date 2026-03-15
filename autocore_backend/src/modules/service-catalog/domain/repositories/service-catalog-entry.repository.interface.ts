import type { ServiceCatalogEntryAggregate } from '../aggregates/service-catalog-entry.aggregate';

export interface IServiceCatalogEntryRepository {
  findById(tenantId: string, id: string): Promise<ServiceCatalogEntryAggregate | null>;
  list(tenantId: string): Promise<ServiceCatalogEntryAggregate[]>;
  save(tenantId: string, entry: ServiceCatalogEntryAggregate): Promise<void>;
}
