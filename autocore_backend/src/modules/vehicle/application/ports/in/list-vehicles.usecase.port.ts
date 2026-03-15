import type { VehicleResponseDto } from '../../dto/vehicle-response.dto';

export interface IListVehiclesUseCase {
  execute(): Promise<VehicleResponseDto[]>;
}
