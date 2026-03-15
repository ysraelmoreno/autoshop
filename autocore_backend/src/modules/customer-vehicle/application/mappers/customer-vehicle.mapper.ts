import type { CustomerVehicleAggregate } from '../../domain/aggregates/customer-vehicle.aggregate';
import type { CustomerVehicleResponseDto } from '../dto/customer-vehicle-response.dto';

export function toCustomerVehicleResponse(
  v: CustomerVehicleAggregate,
): CustomerVehicleResponseDto {
  return {
    id: v.id,
    clientId: v.clientId,
    plate: v.plate,
    brand: v.brand,
    model: v.model,
    year: v.year,
    color: v.color,
    mileage: v.mileage,
    vin: v.vin,
    version: v.version,
  };
}
