import type { ProductCatalogEntryAggregate } from '../aggregates/product-catalog-entry.aggregate';

export interface IProductCatalogEntryRepository {
  findById(tenantId: string, id: string): Promise<ProductCatalogEntryAggregate | null>;
  list(tenantId: string): Promise<ProductCatalogEntryAggregate[]>;
  save(tenantId: string, entry: ProductCatalogEntryAggregate): Promise<void>;
}
