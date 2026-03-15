import type { ProductCatalogEntryResponseDto } from '../../dto/product-catalog-entry-response.dto';

export interface IDeactivateProductCatalogEntryUseCase {
  execute(id: string): Promise<ProductCatalogEntryResponseDto | null>;
}
