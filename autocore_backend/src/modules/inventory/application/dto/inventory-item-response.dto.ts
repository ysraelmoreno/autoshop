export interface InventoryItemResponseDto {
  id: string;
  sku: string;
  name: string;
  branchId: string | null;
  availableQuantity: number;
  reservedQuantity: number;
  version: number;
}
