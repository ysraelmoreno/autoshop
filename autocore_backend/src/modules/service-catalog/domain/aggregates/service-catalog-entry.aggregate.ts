import { BaseAggregate } from '../../../../shared/domain/base-aggregate';

export class ServiceCatalogEntryAggregate extends BaseAggregate {
  readonly sku?: string;
  readonly name: string;
  readonly description: string | null;
  readonly defaultPrice: number;
  readonly category: string | null;
  readonly estimatedMinutes: number | null;
  readonly isActive: boolean;

  protected constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
    description?: string | null;
    defaultPrice: number;
    category?: string | null;
    estimatedMinutes?: number | null;
    isActive: boolean;
  }) {
    super(props);
    this.name = props.name;
    this.description = props.description ?? null;
    this.defaultPrice = props.defaultPrice;
    this.category = props.category ?? null;
    this.estimatedMinutes = props.estimatedMinutes ?? null;
    this.isActive = props.isActive;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    name: string;
    description?: string | null;
    defaultPrice: number;
    category?: string | null;
    estimatedMinutes?: number | null;
  }): ServiceCatalogEntryAggregate {
    if (props.defaultPrice < 0) {
      throw new Error('Default price cannot be negative');
    }
    return new ServiceCatalogEntryAggregate({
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
    defaultPrice: number;
    category: string | null;
    estimatedMinutes: number | null;
    isActive: boolean;
  }): ServiceCatalogEntryAggregate {
    return new ServiceCatalogEntryAggregate(props);
  }

  update(props: {
    name?: string;
    description?: string | null;
    defaultPrice?: number;
    category?: string | null;
    estimatedMinutes?: number | null;
  }): ServiceCatalogEntryAggregate {
    if (props.defaultPrice !== undefined && props.defaultPrice < 0) {
      throw new Error('Default price cannot be negative');
    }
    return new ServiceCatalogEntryAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      name: props.name ?? this.name,
      description: props.description !== undefined ? props.description : this.description,
      defaultPrice: props.defaultPrice ?? this.defaultPrice,
      category: props.category !== undefined ? props.category : this.category,
      estimatedMinutes: props.estimatedMinutes !== undefined ? props.estimatedMinutes : this.estimatedMinutes,
      isActive: this.isActive,
    });
  }

  deactivate(): ServiceCatalogEntryAggregate {
    return new ServiceCatalogEntryAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      name: this.name,
      description: this.description,
      defaultPrice: this.defaultPrice,
      category: this.category,
      estimatedMinutes: this.estimatedMinutes,
      isActive: false,
    });
  }
}
