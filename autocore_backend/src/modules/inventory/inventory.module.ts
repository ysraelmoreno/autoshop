import { Module } from '@nestjs/common';
import {
  CREATE_INVENTORY_ITEM_USE_CASE,
  DELETE_INVENTORY_ITEM_USE_CASE,
  GET_INVENTORY_ITEM_USE_CASE,
  INVENTORY_ITEM_REPOSITORY,
  LIST_INVENTORY_ITEMS_USE_CASE,
  UPDATE_INVENTORY_ITEM_USE_CASE,
} from './application/constants';
import { CreateInventoryItemUseCase } from './application/use-cases/create-inventory-item.usecase';
import { DeleteInventoryItemUseCase } from './application/use-cases/delete-inventory-item.usecase';
import { GetInventoryItemUseCase } from './application/use-cases/get-inventory-item.usecase';
import { ListInventoryItemsUseCase } from './application/use-cases/list-inventory-items.usecase';
import { UpdateInventoryItemUseCase } from './application/use-cases/update-inventory-item.usecase';
import { ReserveInventoryOnServiceOrderApprovedHandler } from './infrastructure/handlers/reserve-inventory-on-service-order-approved.handler';
import { PrismaInventoryItemRepository } from './infrastructure/persistence/prisma-inventory-item.repository';
import { InventoryController } from './presentation/http/inventory.controller';

@Module({
  controllers: [InventoryController],
  providers: [
    {
      provide: INVENTORY_ITEM_REPOSITORY,
      useClass: PrismaInventoryItemRepository,
    },
    {
      provide: CREATE_INVENTORY_ITEM_USE_CASE,
      useClass: CreateInventoryItemUseCase,
    },
    { provide: GET_INVENTORY_ITEM_USE_CASE, useClass: GetInventoryItemUseCase },
    {
      provide: LIST_INVENTORY_ITEMS_USE_CASE,
      useClass: ListInventoryItemsUseCase,
    },
    {
      provide: UPDATE_INVENTORY_ITEM_USE_CASE,
      useClass: UpdateInventoryItemUseCase,
    },
    {
      provide: DELETE_INVENTORY_ITEM_USE_CASE,
      useClass: DeleteInventoryItemUseCase,
    },
    ReserveInventoryOnServiceOrderApprovedHandler,
  ],
})
export class InventoryModule {}
