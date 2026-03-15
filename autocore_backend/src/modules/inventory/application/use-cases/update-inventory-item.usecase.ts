import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IInventoryItemRepository } from '../../domain/repositories/inventory-item.repository.interface';
import type { UpdateInventoryItemDto } from '../dto/update-inventory-item.dto';
import type { IUpdateInventoryItemUseCase } from '../ports/in/update-inventory-item.usecase.port';
import { toInventoryItemResponse } from '../mappers/inventory-item.mapper';
import { INVENTORY_ITEM_REPOSITORY } from '../constants';

@Injectable()
export class UpdateInventoryItemUseCase implements IUpdateInventoryItemUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(INVENTORY_ITEM_REPOSITORY)
    private readonly repository: IInventoryItemRepository,
  ) {}

  async execute(id: string, dto: UpdateInventoryItemDto) {
    const tenantId = this.tenantContext.getTenantId();
    const item = await this.repository.findById(tenantId, id);
    if (!item) return null;
    let updated = item;
    if (dto.name != null) updated = updated.withName(dto.name);
    if (dto.adjustAvailable != null)
      updated = updated.adjustAvailable(dto.adjustAvailable);
    await this.repository.save(tenantId, updated);
    return toInventoryItemResponse(updated);
  }
}
