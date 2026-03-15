import type { CreateServiceCatalogEntryDto } from '../../dto/create-service-catalog-entry.dto';
import type { ServiceCatalogEntryResponseDto } from '../../dto/service-catalog-entry-response.dto';

export interface ICreateServiceCatalogEntryUseCase {
  execute(dto: CreateServiceCatalogEntryDto): Promise<ServiceCatalogEntryResponseDto>;
}
