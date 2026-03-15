import type { CreateVehicleDto } from '../../dto/create-vehicle.dto';
import type { VehicleResponseDto } from '../../dto/vehicle-response.dto';

export interface ICreateVehicleUseCase {
  execute(dto: CreateVehicleDto): Promise<VehicleResponseDto | null>;
}
