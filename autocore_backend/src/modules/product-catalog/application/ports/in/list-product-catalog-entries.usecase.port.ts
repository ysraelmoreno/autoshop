import type { ProductCatalogEntryResponseDto } from '../../dto/product-catalog-entry-response.dto';

export interface IListProductCatalogEntriesUseCase {
  execute(): Promise<ProductCatalogEntryResponseDto[]>;
}
