import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IServiceOrderRepository } from '../../domain/repositories/service-order.repository.interface';
import type {
  IListServiceOrdersUseCase,
  ListServiceOrdersOptions,
} from '../ports/in/list-service-orders.usecase.port';
import { toServiceOrderResponse } from '../mappers/service-order.mapper';
import { SERVICE_ORDER_REPOSITORY } from '../constants';

@Injectable()
export class ListServiceOrdersUseCase implements IListServiceOrdersUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_ORDER_REPOSITORY)
    private readonly repository: IServiceOrderRepository,
  ) {}

  async execute(options?: ListServiceOrdersOptions) {
    const tenantId = this.tenantContext.getTenantId();
    const orders = await this.repository.list(tenantId, options);
    return orders.map(toServiceOrderResponse);
  }
}
