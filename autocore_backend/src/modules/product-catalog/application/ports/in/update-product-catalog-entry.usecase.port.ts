import type { UpdateProductCatalogEntryDto } from '../../dto/update-product-catalog-entry.dto';
import type { ProductCatalogEntryResponseDto } from '../../dto/product-catalog-entry-response.dto';

export interface IUpdateProductCatalogEntryUseCase {
  execute(id: string, dto: UpdateProductCatalogEntryDto): Promise<ProductCatalogEntryResponseDto | null>;
}
