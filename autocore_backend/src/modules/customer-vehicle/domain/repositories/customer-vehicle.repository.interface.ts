import type { CustomerVehicleAggregate } from '../aggregates/customer-vehicle.aggregate';

export interface ICustomerVehicleRepository {
  findById(
    tenantId: string,
    id: string,
  ): Promise<CustomerVehicleAggregate | null>;
  listByClient(
    tenantId: string,
    clientId: string,
  ): Promise<CustomerVehicleAggregate[]>;
  save(tenantId: string, vehicle: CustomerVehicleAggregate): Promise<void>;
}
