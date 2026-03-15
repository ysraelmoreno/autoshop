import type { ServiceOrderAggregate } from '../aggregates/service-order.aggregate';

export interface ServiceOrderListOptions {
  limit?: number;
  clientId?: string;
}

export interface IServiceOrderRepository {
  findById(tenantId: string, id: string): Promise<ServiceOrderAggregate | null>;
  save(tenantId: string, order: ServiceOrderAggregate): Promise<void>;
  list(
    tenantId: string,
    options?: ServiceOrderListOptions,
  ): Promise<ServiceOrderAggregate[]>;
  nextCode(tenantId: string): Promise<string>;
}
