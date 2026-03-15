import type { UpdateVehicleDto } from '../../dto/update-vehicle.dto';
import type { VehicleResponseDto } from '../../dto/vehicle-response.dto';

export interface IUpdateVehicleUseCase {
  execute(id: string, dto: UpdateVehicleDto): Promise<VehicleResponseDto | null>;
}
