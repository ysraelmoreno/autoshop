import { BaseAggregate } from '../../../../shared/domain/base-aggregate';

/**
 * Inventory item (part) as Aggregate Root.
 * US-010: availableQuantity + reservedQuantity; domain forbids negative stock.
 * US-017: branchId associates stock with a branch (null = tenant-wide).
 */
export class InventoryItemAggregate extends BaseAggregate {
  readonly sku: string;
  readonly name: string;
  readonly branchId: string | null;
  readonly availableQuantity: number;
  readonly reservedQuantity: number;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    sku: string;
    name: string;
    branchId?: string | null;
    availableQuantity: number;
    reservedQuantity: number;
  }) {
    super(props);
    this.sku = props.sku;
    this.name = props.name;
    this.branchId = props.branchId ?? null;
    this.availableQuantity = props.availableQuantity;
    this.reservedQuantity = props.reservedQuantity;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    sku: string;
    name: string;
    branchId?: string | null;
    initialQuantity?: number;
  }): InventoryItemAggregate {
    const qty = props.initialQuantity ?? 0;
    if (qty < 0) {
      throw new Error('Initial quantity cannot be negative');
    }
    return new InventoryItemAggregate({
      ...props,
      availableQuantity: qty,
      reservedQuantity: 0,
    });
  }

  static fromPersistence(props: {
    id: string;
    tenantId: string;
    version: number;
    sku: string;
    name: string;
    branchId?: string | null;
    availableQuantity: number;
    reservedQuantity: number;
  }): InventoryItemAggregate {
    return new InventoryItemAggregate(props);
  }

  reserve(quantity: number): InventoryItemAggregate {
    if (quantity <= 0) {
      throw new Error('Reserve quantity must be positive');
    }
    if (this.availableQuantity < quantity) {
      throw new Error(
        `Insufficient stock: available ${this.availableQuantity}, requested ${quantity}`,
      );
    }
    return new InventoryItemAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      sku: this.sku,
      name: this.name,
      branchId: this.branchId,
      availableQuantity: this.availableQuantity - quantity,
      reservedQuantity: this.reservedQuantity + quantity,
    });
  }

  adjustAvailable(delta: number): InventoryItemAggregate {
    const next = this.availableQuantity + delta;
    if (next < 0) {
      throw new Error('Available quantity cannot be negative');
    }
    return new InventoryItemAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      sku: this.sku,
      name: this.name,
      branchId: this.branchId,
      availableQuantity: next,
      reservedQuantity: this.reservedQuantity,
    });
  }

  withName(name: string): InventoryItemAggregate {
    return new InventoryItemAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      sku: this.sku,
      name,
      branchId: this.branchId,
      availableQuantity: this.availableQuantity,
      reservedQuantity: this.reservedQuantity,
    });
  }
}
