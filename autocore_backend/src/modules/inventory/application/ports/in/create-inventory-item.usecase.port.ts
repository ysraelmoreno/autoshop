import type { CreateInventoryItemDto } from '../../dto/create-inventory-item.dto';
import type { InventoryItemResponseDto } from '../../dto/inventory-item-response.dto';

export interface ICreateInventoryItemUseCase {
  execute(
    dto: CreateInventoryItemDto,
  ): Promise<InventoryItemResponseDto | null>;
}
