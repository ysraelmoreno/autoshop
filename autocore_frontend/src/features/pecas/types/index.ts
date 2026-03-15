export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  branchId: string | null;
  availableQuantity: number;
  reservedQuantity: number;
  version: number;
}

export interface CreateInventoryItemDto {
  sku: string;
  name: string;
  initialQuantity?: number;
  branchId?: string | null;
}

export interface UpdateInventoryItemDto {
  name?: string;
  adjustAvailable?: number;
}
