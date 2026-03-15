import type { VehicleResponseDto } from '../../dto/vehicle-response.dto';

export interface IReserveVehicleUseCase {
  execute(id: string): Promise<VehicleResponseDto | null>;
}
