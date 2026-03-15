import type { VehicleResponseDto } from '../../dto/vehicle-response.dto';

export interface IGetVehicleUseCase {
  execute(id: string): Promise<VehicleResponseDto | null>;
}
