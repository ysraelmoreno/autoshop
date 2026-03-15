import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IInventoryItemRepository } from '../../domain/repositories/inventory-item.repository.interface';
import type { IListInventoryItemsUseCase } from '../ports/in/list-inventory-items.usecase.port';
import { toInventoryItemResponse } from '../mappers/inventory-item.mapper';
import { INVENTORY_ITEM_REPOSITORY } from '../constants';

@Injectable()
export class ListInventoryItemsUseCase implements IListInventoryItemsUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(INVENTORY_ITEM_REPOSITORY)
    private readonly repository: IInventoryItemRepository,
  ) {}

  async execute() {
    const tenantId = this.tenantContext.getTenantId();
    const items = await this.repository.list(tenantId);
    return items.map(toInventoryItemResponse);
  }
}
