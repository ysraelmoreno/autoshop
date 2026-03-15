import type { ServiceCatalogEntryResponseDto } from '../../dto/service-catalog-entry-response.dto';

export interface IListServiceCatalogEntriesUseCase {
  execute(): Promise<ServiceCatalogEntryResponseDto[]>;
}
