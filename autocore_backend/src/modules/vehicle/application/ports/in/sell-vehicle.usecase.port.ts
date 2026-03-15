import type { VehicleResponseDto } from '../../dto/vehicle-response.dto';

export interface ISellVehicleUseCase {
  execute(id: string): Promise<VehicleResponseDto | null>;
}
