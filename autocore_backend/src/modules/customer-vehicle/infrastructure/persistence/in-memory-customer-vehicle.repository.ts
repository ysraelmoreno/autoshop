import { Injectable } from '@nestjs/common';
import type { CustomerVehicleAggregate } from '../../domain/aggregates/customer-vehicle.aggregate';
import type { ICustomerVehicleRepository } from '../../domain/repositories/customer-vehicle.repository.interface';

@Injectable()
export class InMemoryCustomerVehicleRepository
  implements ICustomerVehicleRepository
{
  private readonly store = new Map<string, CustomerVehicleAggregate>();

  private key(tenantId: string, id: string): string {
    return `${tenantId}:${id}`;
  }

  async findById(
    tenantId: string,
    id: string,
  ): Promise<CustomerVehicleAggregate | null> {
    return this.store.get(this.key(tenantId, id)) ?? null;
  }

  async listByClient(
    tenantId: string,
    clientId: string,
  ): Promise<CustomerVehicleAggregate[]> {
    return [...this.store.values()].filter(
      (v) => v.tenantId === tenantId && v.clientId === clientId,
    );
  }

  async save(
    tenantId: string,
    vehicle: CustomerVehicleAggregate,
  ): Promise<void> {
    this.store.set(this.key(tenantId, vehicle.id), vehicle);
  }
}
