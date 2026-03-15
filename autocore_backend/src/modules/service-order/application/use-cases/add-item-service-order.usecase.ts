import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IServiceOrderRepository } from '../../domain/repositories/service-order.repository.interface';
import type { AddItemDto } from '../dto/add-item.dto';
import type { IAddItemServiceOrderUseCase } from '../ports/in/add-item-service-order.usecase.port';
import { toServiceOrderResponse } from '../mappers/service-order.mapper';
import { SERVICE_ORDER_REPOSITORY } from '../constants';
import { randomUUID } from 'node:crypto';

@Injectable()
export class AddItemServiceOrderUseCase implements IAddItemServiceOrderUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_ORDER_REPOSITORY)
    private readonly repository: IServiceOrderRepository,
  ) {}

  async execute(serviceOrderId: string, dto: AddItemDto) {
    const tenantId = this.tenantContext.getTenantId();
    const order = await this.repository.findById(tenantId, serviceOrderId);
    if (!order) return null;
    const updated = order.addItem({
      id: randomUUID(),
      description: dto.description,
      type: dto.type,
      quantity: dto.quantity,
      unitPrice: dto.unitPrice,
      inventoryItemId: dto.inventoryItemId,
      serviceId: dto.serviceId,
      productId: dto.productId,
    });
    await this.repository.save(tenantId, updated);
    return toServiceOrderResponse(updated);
  }
}
