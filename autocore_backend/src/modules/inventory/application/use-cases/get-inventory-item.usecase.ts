import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IInventoryItemRepository } from '../../domain/repositories/inventory-item.repository.interface';
import type { IGetInventoryItemUseCase } from '../ports/in/get-inventory-item.usecase.port';
import { toInventoryItemResponse } from '../mappers/inventory-item.mapper';
import { INVENTORY_ITEM_REPOSITORY } from '../constants';

@Injectable()
export class GetInventoryItemUseCase implements IGetInventoryItemUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(INVENTORY_ITEM_REPOSITORY)
    private readonly repository: IInventoryItemRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const item = await this.repository.findById(tenantId, id);
    if (!item) return null;
    return toInventoryItemResponse(item);
  }
}
