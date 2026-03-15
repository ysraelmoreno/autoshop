export interface ServiceCatalogEntryResponseDto {
  id: string;
  name: string;
  description: string | null;
  defaultPrice: number;
  category: string | null;
  estimatedMinutes: number | null;
  isActive: boolean;
  version: number;
}
