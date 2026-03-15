import type { InventoryItemAggregate } from '../aggregates/inventory-item.aggregate';

/**
 * Repository port. REGRA M1: tenantId in all methods.
 */
export interface IInventoryItemRepository {
  findById(
    tenantId: string,
    id: string,
  ): Promise<InventoryItemAggregate | null>;
  findBySku(
    tenantId: string,
    sku: string,
  ): Promise<InventoryItemAggregate | null>;
  list(tenantId: string): Promise<InventoryItemAggregate[]>;
  save(tenantId: string, item: InventoryItemAggregate): Promise<void>;
  delete(tenantId: string, id: string): Promise<void>;
}
