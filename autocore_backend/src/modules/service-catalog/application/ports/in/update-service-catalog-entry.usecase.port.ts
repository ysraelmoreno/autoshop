import type { UpdateServiceCatalogEntryDto } from '../../dto/update-service-catalog-entry.dto';
import type { ServiceCatalogEntryResponseDto } from '../../dto/service-catalog-entry-response.dto';

export interface IUpdateServiceCatalogEntryUseCase {
  execute(id: string, dto: UpdateServiceCatalogEntryDto): Promise<ServiceCatalogEntryResponseDto | null>;
}
