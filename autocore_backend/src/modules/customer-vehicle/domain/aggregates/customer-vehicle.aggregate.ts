import { BaseAggregate } from '../../../../shared/domain/base-aggregate';

export class CustomerVehicleAggregate extends BaseAggregate {
  readonly clientId: string;
  readonly plate: string;
  readonly brand: string;
  readonly model: string;
  readonly year: number;
  readonly color: string | null;
  readonly mileage: number | null;
  readonly vin: string | null;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    clientId: string;
    plate: string;
    brand: string;
    model: string;
    year: number;
    color?: string | null;
    mileage?: number | null;
    vin?: string | null;
  }) {
    super(props);
    this.clientId = props.clientId;
    this.plate = props.plate;
    this.brand = props.brand;
    this.model = props.model;
    this.year = props.year;
    this.color = props.color ?? null;
    this.mileage = props.mileage ?? null;
    this.vin = props.vin ?? null;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    clientId: string;
    plate: string;
    brand: string;
    model: string;
    year: number;
    color?: string | null;
    mileage?: number | null;
    vin?: string | null;
  }): CustomerVehicleAggregate {
    const normalizedPlate = props.plate.trim().toUpperCase();
    if (!normalizedPlate) throw new Error('Plate is required');
    if (!props.brand.trim()) throw new Error('Brand is required');
    if (!props.model.trim()) throw new Error('Model is required');

    return new CustomerVehicleAggregate({
      ...props,
      plate: normalizedPlate,
      vin: props.vin?.trim().toUpperCase() ?? null,
    });
  }

  static fromPersistence(props: {
    id: string;
    tenantId: string;
    version: number;
    clientId: string;
    plate: string;
    brand: string;
    model: string;
    year: number;
    color: string | null;
    mileage: number | null;
    vin: string | null;
  }): CustomerVehicleAggregate {
    return new CustomerVehicleAggregate(props);
  }
}
