import type { VehicleAggregate } from '../aggregates/vehicle.aggregate';

export interface IVehicleRepository {
  findById(tenantId: string, id: string): Promise<VehicleAggregate | null>;
  findByPlate(tenantId: string, plate: string): Promise<VehicleAggregate | null>;
  list(tenantId: string): Promise<VehicleAggregate[]>;
  save(tenantId: string, vehicle: VehicleAggregate): Promise<void>;
  delete(tenantId: string, id: string): Promise<void>;
}
