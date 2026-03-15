import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IServiceOrderRepository } from '../../domain/repositories/service-order.repository.interface';
import type { ICancelServiceOrderUseCase } from '../ports/in/cancel-service-order.usecase.port';
import { toServiceOrderResponse } from '../mappers/service-order.mapper';
import { SERVICE_ORDER_REPOSITORY } from '../constants';

/**
 * US-009/016: Cancel OS. Domain events are collected by the aggregate
 * and persisted atomically by the repository (Outbox Pattern).
 */
@Injectable()
export class CancelServiceOrderUseCase implements ICancelServiceOrderUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_ORDER_REPOSITORY)
    private readonly repository: IServiceOrderRepository,
  ) {}

  async execute(serviceOrderId: string) {
    const tenantId = this.tenantContext.getTenantId();
    const order = await this.repository.findById(tenantId, serviceOrderId);
    if (!order) return null;
    const cancelled = order.cancel();
    await this.repository.save(tenantId, cancelled);
    return toServiceOrderResponse(cancelled);
  }
}
