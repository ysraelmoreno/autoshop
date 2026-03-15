import type { ServiceCatalogEntryResponseDto } from '../../dto/service-catalog-entry-response.dto';

export interface IDeactivateServiceCatalogEntryUseCase {
  execute(id: string): Promise<ServiceCatalogEntryResponseDto | null>;
}
