import { Injectable } from '@nestjs/common';
import type { InventoryItemAggregate } from '../../domain/aggregates/inventory-item.aggregate';
import type { IInventoryItemRepository } from '../../domain/repositories/inventory-item.repository.interface';

@Injectable()
export class InMemoryInventoryItemRepository implements IInventoryItemRepository {
  private readonly store = new Map<string, InventoryItemAggregate>();

  private key(tenantId: string, id: string): string {
    return `${tenantId}:${id}`;
  }

  async findById(
    tenantId: string,
    id: string,
  ): Promise<InventoryItemAggregate | null> {
    return await Promise.resolve(
      this.store.get(this.key(tenantId, id)) ?? null,
    );
  }

  async findBySku(
    tenantId: string,
    sku: string,
  ): Promise<InventoryItemAggregate | null> {
    const items = [...this.store.values()].filter(
      (i) => i.tenantId === tenantId && i.sku === sku,
    );
    return await Promise.resolve(items[0] ?? null);
  }

  async list(tenantId: string): Promise<InventoryItemAggregate[]> {
    const list = [...this.store.values()].filter(
      (i) => i.tenantId === tenantId,
    );
    return await Promise.resolve(list);
  }

  async save(tenantId: string, item: InventoryItemAggregate): Promise<void> {
    const existing = this.store.get(this.key(tenantId, item.id));
    if (
      existing &&
      item.version !== existing.version + 1 &&
      item.version !== 1
    ) {
      throw new Error('Optimistic locking: version conflict');
    }
    this.store.set(this.key(tenantId, item.id), item);
    await Promise.resolve();
  }

  async delete(tenantId: string, id: string): Promise<void> {
    this.store.delete(this.key(tenantId, id));
    await Promise.resolve();
  }
}
