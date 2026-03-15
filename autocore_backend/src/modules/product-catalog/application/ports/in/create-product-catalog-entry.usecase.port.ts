import type { CreateProductCatalogEntryDto } from '../../dto/create-product-catalog-entry.dto';
import type { ProductCatalogEntryResponseDto } from '../../dto/product-catalog-entry-response.dto';

export interface ICreateProductCatalogEntryUseCase {
  execute(dto: CreateProductCatalogEntryDto): Promise<ProductCatalogEntryResponseDto>;
}
