import { randomUUID } from 'node:crypto';
import { BaseAggregate } from '../../../../shared/domain/base-aggregate';
import {
  canTransition,
  type VehicleStatusValue,
} from '../value-objects/vehicle-status.vo';
import type { VehicleSoldEvent } from '../events/vehicle-sold.event';

/**
 * US-014/015: Vehicle aggregate. States AVAILABLE, RESERVED, SOLD.
 * US-017: branchId associates vehicle with a branch (null = tenant-wide).
 */
export class VehicleAggregate extends BaseAggregate {
  readonly plate: string;
  readonly description: string | null;
  readonly branchId: string | null;
  readonly status: VehicleStatusValue;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    plate: string;
    description: string | null;
    branchId?: string | null;
    status: VehicleStatusValue;
  }) {
    super(props);
    this.plate = props.plate;
    this.description = props.description;
    this.branchId = props.branchId ?? null;
    this.status = props.status;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    plate: string;
    description?: string | null;
    branchId?: string | null;
  }): VehicleAggregate {
    const normalizedPlate = props.plate.trim().toUpperCase();
    if (!normalizedPlate) throw new Error('Plate is required');
    return new VehicleAggregate({
      ...props,
      plate: normalizedPlate,
      description: props.description ?? null,
      status: 'AVAILABLE',
    });
  }

  reserve(): VehicleAggregate {
    if (!canTransition(this.status, 'RESERVED')) {
      throw new Error(`Cannot reserve from status ${this.status}`);
    }
    return new VehicleAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      plate: this.plate,
      description: this.description,
      branchId: this.branchId,
      status: 'RESERVED',
    });
  }

  release(): VehicleAggregate {
    if (!canTransition(this.status, 'AVAILABLE')) {
      throw new Error(`Cannot release from status ${this.status}`);
    }
    return new VehicleAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      plate: this.plate,
      description: this.description,
      branchId: this.branchId,
      status: 'AVAILABLE',
    });
  }

  sell(): VehicleAggregate {
    if (!canTransition(this.status, 'SOLD')) {
      throw new Error(`Cannot sell from status ${this.status}`);
    }
    const next = new VehicleAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      plate: this.plate,
      description: this.description,
      branchId: this.branchId,
      status: 'SOLD',
    });
    const event: VehicleSoldEvent = {
      eventId: randomUUID(),
      type: 'VehicleSold',
      occurredAt: new Date(),
      aggregateId: this.id,
      tenantId: this.tenantId,
      vehicleId: this.id,
      plate: this.plate,
    };
    next.addDomainEvent(event);
    return next;
  }

  withDescription(description: string | null): VehicleAggregate {
    return new VehicleAggregate({
      id: this.id,
      tenantId: this.tenantId,
      version: this.version + 1,
      plate: this.plate,
      description,
      branchId: this.branchId,
      status: this.status,
    });
  }

  static fromPersistence(props: {
    id: string;
    tenantId: string;
    version: number;
    plate: string;
    description: string | null;
    branchId?: string | null;
    status: VehicleStatusValue;
  }): VehicleAggregate {
    return new VehicleAggregate(props);
  }
}
