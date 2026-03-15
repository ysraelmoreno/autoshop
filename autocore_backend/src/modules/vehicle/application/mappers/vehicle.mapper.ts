import type { VehicleAggregate } from '../../domain/aggregates/vehicle.aggregate';
import type { VehicleResponseDto } from '../dto/vehicle-response.dto';

export function toVehicleResponse(vehicle: VehicleAggregate): VehicleResponseDto {
  return {
    id: vehicle.id,
    plate: vehicle.plate,
    description: vehicle.description,
    branchId: vehicle.branchId,
    status: vehicle.status,
    version: vehicle.version,
  };
}
