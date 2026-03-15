import type { InventoryItemResponseDto } from '../../dto/inventory-item-response.dto';

export interface IListInventoryItemsUseCase {
  execute(): Promise<InventoryItemResponseDto[]>;
}
