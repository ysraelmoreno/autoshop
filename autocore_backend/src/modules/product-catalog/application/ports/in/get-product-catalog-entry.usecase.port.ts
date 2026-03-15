import type { ProductCatalogEntryResponseDto } from '../../dto/product-catalog-entry-response.dto';

export interface IGetProductCatalogEntryUseCase {
  execute(id: string): Promise<ProductCatalogEntryResponseDto | null>;
}
