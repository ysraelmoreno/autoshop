import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  FeatureGuard,
  RequireFeature,
} from '../../../../shared/feature-gating';
import { CreateInventoryItemDto } from '../../application/dto/create-inventory-item.dto';
import { UpdateInventoryItemDto } from '../../application/dto/update-inventory-item.dto';
import {
  CREATE_INVENTORY_ITEM_USE_CASE,
  DELETE_INVENTORY_ITEM_USE_CASE,
  GET_INVENTORY_ITEM_USE_CASE,
  LIST_INVENTORY_ITEMS_USE_CASE,
  UPDATE_INVENTORY_ITEM_USE_CASE,
} from '../../application/constants';
import type { ICreateInventoryItemUseCase } from '../../application/ports/in/create-inventory-item.usecase.port';
import type { IDeleteInventoryItemUseCase } from '../../application/ports/in/delete-inventory-item.usecase.port';
import type { IGetInventoryItemUseCase } from '../../application/ports/in/get-inventory-item.usecase.port';
import type { IListInventoryItemsUseCase } from '../../application/ports/in/list-inventory-items.usecase.port';
import type { IUpdateInventoryItemUseCase } from '../../application/ports/in/update-inventory-item.usecase.port';

@RequireFeature('PARTS')
@UseGuards(AuthGuard('jwt'), FeatureGuard)
@Controller('inventory')
export class InventoryController {
  constructor(
    @Inject(CREATE_INVENTORY_ITEM_USE_CASE)
    private readonly create: ICreateInventoryItemUseCase,
    @Inject(GET_INVENTORY_ITEM_USE_CASE)
    private readonly get: IGetInventoryItemUseCase,
    @Inject(LIST_INVENTORY_ITEMS_USE_CASE)
    private readonly list: IListInventoryItemsUseCase,
    @Inject(UPDATE_INVENTORY_ITEM_USE_CASE)
    private readonly update: IUpdateInventoryItemUseCase,
    @Inject(DELETE_INVENTORY_ITEM_USE_CASE)
    private readonly deleteItem: IDeleteInventoryItemUseCase,
  ) {}

  @Post()
  async createItem(@Body() dto: CreateInventoryItemDto) {
    return this.create.execute(dto);
  }

  @Get()
  async listItems() {
    return this.list.execute();
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.get.execute(id);
  }

  @Patch(':id')
  async updateItem(
    @Param('id') id: string,
    @Body() dto: UpdateInventoryItemDto,
  ) {
    return this.update.execute(id, dto);
  }

  @Delete(':id')
  async deleteById(@Param('id') id: string) {
    return this.deleteItem.execute(id);
  }
}
