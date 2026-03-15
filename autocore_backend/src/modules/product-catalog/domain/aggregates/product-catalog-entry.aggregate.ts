import { BaseAggregate } from '../../../../shared/domain/base-aggregate';

export class ProductCatalogEntryAggregate extends BaseAggregate {
  readonly name: string;
  readonly description: string | null;
  readonly sku: string | null;
  readonly defaultPrice: number;
  readonly category: string | null;
  readonly brand: string | null;
  readonly isActive: boolean;

  protected constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
    description?: string | null;
    sku?: string | null;
    defaultPrice: number;
    category?: string | null;
    brand?: string | null;
    isActive: boolean;
  }) {
    super(props);
    this.name = props.name;
    this.description = props.description ?? null;
    this.sku = props.sku ?? null;
    this.defaultPrice = props.defaultPrice;
    this.category = props.category ?? null;
    this.brand = props.brand ?? null;
    this.isActive = props.isActive;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
    description?: string | null;
    sku?: string | null;
    defaultPrice: number;
    category?: string | null;
    brand?: string | null;
  }): ProductCatalogEntryAggregate {
    if (props.defaultPrice < 0) {
      throw new Error('Default price cannot be negative');
    }
    return new ProductCatalogEntryAggregate({
      ...props,
      isActive: true,
    });
  }

  static fromPersistence(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
    description: string | null;
    sku: string | null;
    defaultPrice: number;
    category: string | null;
    brand: string | null;
    isActive: boolean;
  }): ProductCatalogEntryAggregate {
    return new ProductCatalogEntryAggregate(props);
  }

  update(props: {
    name?: string;
    description?: string | null;
    sku?: string | null;
    defaultPrice?: number;
    category?: string | null;
    brand?: string | null;
  }): ProductCatalogEntryAggregate {
    if (props.defaultPrice !== undefined && props.defaultPrice < 0) {
      throw new Error('Default price cannot be negative');
    }
    return new ProductCatalogEntryAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      name: props.name ?? this.name,
      description: props.description !== undefined ? props.description : this.description,
      sku: props.sku !== undefined ? props.sku : this.sku,
      defaultPrice: props.defaultPrice ?? this.defaultPrice,
      category: props.category !== undefined ? props.category : this.category,
      brand: props.brand !== undefined ? props.brand : this.brand,
      isActive: this.isActive,
    });
  }

  deactivate(): ProductCatalogEntryAggregate {
    return new ProductCatalogEntryAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      name: this.name,
      description: this.description,
      sku: this.sku,
      defaultPrice: this.defaultPrice,
      category: this.category,
      brand: this.brand,
      isActive: false,
    });
  }
}
