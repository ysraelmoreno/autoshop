import { Injectable } from '@nestjs/common';
import type { ServiceOrderAggregate } from '../../domain/aggregates/service-order.aggregate';
import type {
  IServiceOrderRepository,
  ServiceOrderListOptions,
} from '../../domain/repositories/service-order.repository.interface';

@Injectable()
export class InMemoryServiceOrderRepository implements IServiceOrderRepository {
  private readonly store = new Map<string, ServiceOrderAggregate>();

  private key(tenantId: string, id: string): string {
    return `${tenantId}:${id}`;
  }

  async nextCode(tenantId: string): Promise<string> {
    const orders = [...this.store.values()].filter(
      (o) => o.tenantId === tenantId,
    );
    return `OS-${String(orders.length + 1).padStart(6, '0')}`;
  }

  async findById(
    tenantId: string,
    id: string,
  ): Promise<ServiceOrderAggregate | null> {
    return await Promise.resolve(
      this.store.get(this.key(tenantId, id)) ?? null,
    );
  }

  async save(tenantId: string, order: ServiceOrderAggregate): Promise<void> {
    const existing = this.store.get(this.key(tenantId, order.id));
    if (
      existing &&
      order.version !== existing.version + 1 &&
      order.version !== 1
    ) {
      throw new Error('Optimistic locking: version conflict');
    }
    this.store.set(this.key(tenantId, order.id), order);
    await Promise.resolve();
  }

  async list(
    tenantId: string,
    options?: ServiceOrderListOptions,
  ): Promise<ServiceOrderAggregate[]> {
    let list = [...this.store.values()].filter(
      (o) => o.tenantId === tenantId,
    );
    if (options?.limit) {
      list = list.slice(0, options.limit);
    }
    return await Promise.resolve(list);
  }
}
