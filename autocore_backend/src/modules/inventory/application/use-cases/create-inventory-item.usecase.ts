import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { InventoryItemAggregate } from '../../domain/aggregates/inventory-item.aggregate';
import type { IInventoryItemRepository } from '../../domain/repositories/inventory-item.repository.interface';
import type { CreateInventoryItemDto } from '../dto/create-inventory-item.dto';
import type { ICreateInventoryItemUseCase } from '../ports/in/create-inventory-item.usecase.port';
import { toInventoryItemResponse } from '../mappers/inventory-item.mapper';
import { INVENTORY_ITEM_REPOSITORY } from '../constants';

@Injectable()
export class CreateInventoryItemUseCase implements ICreateInventoryItemUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(INVENTORY_ITEM_REPOSITORY)
    private readonly repository: IInventoryItemRepository,
  ) {}

  async execute(dto: CreateInventoryItemDto) {
    const tenantId = this.tenantContext.getTenantId();
    const existing = await this.repository.findBySku(tenantId, dto.sku);
    if (existing) return null;
    const item = InventoryItemAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      sku: dto.sku,
      name: dto.name,
      branchId: dto.branchId ?? null,
      initialQuantity: dto.initialQuantity,
    });
    await this.repository.save(tenantId, item);
    return toInventoryItemResponse(item);
  }
}
