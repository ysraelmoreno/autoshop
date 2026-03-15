import type { InventoryItemAggregate } from '../../domain/aggregates/inventory-item.aggregate';
import type { InventoryItemResponseDto } from '../dto/inventory-item-response.dto';

export function toInventoryItemResponse(
  item: InventoryItemAggregate,
): InventoryItemResponseDto {
  return {
    id: item.id,
    sku: item.sku,
    name: item.name,
    branchId: item.branchId,
    availableQuantity: item.availableQuantity,
    reservedQuantity: item.reservedQuantity,
    version: item.version,
  };
}
