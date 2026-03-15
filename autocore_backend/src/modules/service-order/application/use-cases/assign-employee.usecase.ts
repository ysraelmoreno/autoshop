import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IServiceOrderRepository } from '../../domain/repositories/service-order.repository.interface';
import { toServiceOrderResponse } from '../mappers/service-order.mapper';
import { SERVICE_ORDER_REPOSITORY } from '../constants';
import type { ServiceOrderResponseDto } from '../dto/service-order-response.dto';

export interface IAssignEmployeeUseCase {
  execute(orderId: string, employeeId: string): Promise<ServiceOrderResponseDto>;
}

@Injectable()
export class AssignEmployeeUseCase implements IAssignEmployeeUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_ORDER_REPOSITORY)
    private readonly repository: IServiceOrderRepository,
  ) {}

  async execute(orderId: string, employeeId: string) {
    const tenantId = this.tenantContext.getTenantId();
    const order = await this.repository.findById(tenantId, orderId);
    if (!order) throw new Error('Service order not found');

    const updated = order.assignEmployee(employeeId);
    await this.repository.save(tenantId, updated);
    return toServiceOrderResponse(updated);
  }
}
