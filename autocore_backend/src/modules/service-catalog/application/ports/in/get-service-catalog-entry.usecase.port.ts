import type { ServiceCatalogEntryResponseDto } from '../../dto/service-catalog-entry-response.dto';

export interface IGetServiceCatalogEntryUseCase {
  execute(id: string): Promise<ServiceCatalogEntryResponseDto | null>;
}
