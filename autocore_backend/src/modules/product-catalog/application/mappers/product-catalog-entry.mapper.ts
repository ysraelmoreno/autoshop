import type { ProductCatalogEntryAggregate } from '../../domain/aggregates/product-catalog-entry.aggregate';
import type { ProductCatalogEntryResponseDto } from '../dto/product-catalog-entry-response.dto';

export function toProductCatalogEntryResponse(
  entry: ProductCatalogEntryAggregate,
): ProductCatalogEntryResponseDto {
  return {
    id: entry.id,
    name: entry.name,
    description: entry.description,
    sku: entry.sku,
    defaultPrice: entry.defaultPrice,
    category: entry.category,
    brand: entry.brand,
    isActive: entry.isActive,
    version: entry.version,
  };
}
