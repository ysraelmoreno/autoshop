import type { InventoryItemResponseDto } from '../../dto/inventory-item-response.dto';

export interface IGetInventoryItemUseCase {
  execute(id: string): Promise<InventoryItemResponseDto | null>;
}
