export const ITEM_TYPES = ['PART', 'SERVICE'] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export interface ServiceOrderItemProps {
  id: string;
  description: string;
  type: ItemType;
  quantity: number;
  unitPrice: number;
  inventoryItemId?: string | null;
  serviceId?: string | null;
  productId?: string | null;
}

export class ServiceOrderItem {
  readonly id: string;
  readonly description: string;
  readonly type: ItemType;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly inventoryItemId: string | null;
  readonly serviceId: string | null;
  readonly productId: string | null;

  private constructor(props: ServiceOrderItemProps) {
    this.id = props.id;
    this.description = props.description;
    this.type = props.type;
    this.quantity = props.quantity;
    this.unitPrice = props.unitPrice;
    this.inventoryItemId = props.inventoryItemId ?? null;
    this.serviceId = props.serviceId ?? null;
    this.productId = props.productId ?? null;
  }

  static create(props: ServiceOrderItemProps): ServiceOrderItem {
    if (props.quantity <= 0 || props.unitPrice < 0) {
      throw new Error('Invalid item quantity or unitPrice');
    }
    return new ServiceOrderItem(props);
  }

  getAmount(): number {
    return this.quantity * this.unitPrice;
  }
}
