import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IInventoryItemRepository } from '../../domain/repositories/inventory-item.repository.interface';
import type { IDeleteInventoryItemUseCase } from '../ports/in/delete-inventory-item.usecase.port';
import { INVENTORY_ITEM_REPOSITORY } from '../constants';

@Injectable()
export class DeleteInventoryItemUseCase implements IDeleteInventoryItemUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(INVENTORY_ITEM_REPOSITORY)
    private readonly repository: IInventoryItemRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const item = await this.repository.findById(tenantId, id);
    if (!item) return false;
    await this.repository.delete(tenantId, id);
    return true;
  }
}
