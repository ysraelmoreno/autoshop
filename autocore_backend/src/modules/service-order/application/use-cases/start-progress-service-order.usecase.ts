import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IServiceOrderRepository } from '../../domain/repositories/service-order.repository.interface';
import type { IStartProgressServiceOrderUseCase } from '../ports/in/start-progress-service-order.usecase.port';
import { toServiceOrderResponse } from '../mappers/service-order.mapper';
import { SERVICE_ORDER_REPOSITORY } from '../constants';

@Injectable()
export class StartProgressServiceOrderUseCase
  implements IStartProgressServiceOrderUseCase
{
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_ORDER_REPOSITORY)
    private readonly repository: IServiceOrderRepository,
  ) {}

  async execute(serviceOrderId: string) {
    const tenantId = this.tenantContext.getTenantId();
    const order = await this.repository.findById(tenantId, serviceOrderId);
    if (!order) return null;
    const started = order.startProgress();
    await this.repository.save(tenantId, started);
    return toServiceOrderResponse(started);
  }
}
