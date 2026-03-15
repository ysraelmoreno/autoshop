import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { ServiceOrderAggregate } from '../../domain/aggregates/service-order.aggregate';
import type { IServiceOrderRepository } from '../../domain/repositories/service-order.repository.interface';
import type { CreateServiceOrderDto } from '../dto/create-service-order.dto';
import type { ICreateServiceOrderUseCase } from '../ports/in/create-service-order.usecase.port';
import { toServiceOrderResponse } from '../mappers/service-order.mapper';
import { SERVICE_ORDER_REPOSITORY } from '../constants';
import { randomUUID } from 'node:crypto';

@Injectable()
export class CreateServiceOrderUseCase implements ICreateServiceOrderUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_ORDER_REPOSITORY)
    private readonly repository: IServiceOrderRepository,
  ) {}

  async execute(dto: CreateServiceOrderDto) {
    const tenantId = this.tenantContext.getTenantId();
    const code = await this.repository.nextCode(tenantId);

    const items = (dto.items ?? []).map((item) => ({
      id: randomUUID(),
      description: item.description,
      type: item.type,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      inventoryItemId: item.inventoryItemId ?? null,
      serviceId: item.serviceId ?? null,
      productId: item.productId ?? null,
    }));

    const order = ServiceOrderAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      code,
      clientId: dto.clientId,
      vehicleId: dto.vehicleId,
      assignedEmployeeId: dto.assignedEmployeeId ?? null,
      createdByEmployeeId: dto.createdByEmployeeId ?? null,
      branchId: dto.branchId ?? null,
      complaint: dto.complaint ?? null,
      initialDiagnosis: dto.initialDiagnosis ?? null,
      odometer: dto.odometer ?? null,
      fuelLevel: dto.fuelLevel ?? null,
      requestedAt: dto.requestedAt ? new Date(dto.requestedAt) : null,
      expectedDeliveryAt: dto.expectedDeliveryAt ? new Date(dto.expectedDeliveryAt) : null,
      notes: dto.notes ?? null,
      discount: dto.discount ?? 0,
      inspection: dto.inspection ?? null,
      attachments: dto.attachments ?? null,
      items,
    });

    await this.repository.save(tenantId, order);
    return toServiceOrderResponse(order);
  }
}
