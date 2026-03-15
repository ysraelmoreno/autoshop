export interface ProductCatalogEntryResponseDto {
  id: string;
  name: string;
  description: string | null;
  sku: string | null;
  defaultPrice: number;
  category: string | null;
  brand: string | null;
  isActive: boolean;
  version: number;
}
