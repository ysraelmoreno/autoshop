import type { ServiceCatalogEntryAggregate } from '../../domain/aggregates/service-catalog-entry.aggregate';
import type { ServiceCatalogEntryResponseDto } from '../dto/service-catalog-entry-response.dto';

export function toServiceCatalogEntryResponse(
  entry: ServiceCatalogEntryAggregate,
): ServiceCatalogEntryResponseDto {
  return {
    id: entry.id,
    name: entry.name,
    description: entry.description,
    defaultPrice: entry.defaultPrice,
    category: entry.category,
    estimatedMinutes: entry.estimatedMinutes,
    isActive: entry.isActive,
    version: entry.version,
  };
}
