import type { UpdateInventoryItemDto } from '../../dto/update-inventory-item.dto';
import type { InventoryItemResponseDto } from '../../dto/inventory-item-response.dto';

export interface IUpdateInventoryItemUseCase {
  execute(
    id: string,
    dto: UpdateInventoryItemDto,
  ): Promise<InventoryItemResponseDto | null>;
}
