import type { VehicleResponseDto } from '../../dto/vehicle-response.dto';

export interface IReleaseVehicleUseCase {
  execute(id: string): Promise<VehicleResponseDto | null>;
}
