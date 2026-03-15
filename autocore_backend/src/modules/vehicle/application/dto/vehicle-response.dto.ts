import type { VehicleStatusValue } from '../../domain/value-objects/vehicle-status.vo';

export interface VehicleResponseDto {
  id: string;
  plate: string;
  description: string | null;
  branchId: string | null;
  status: VehicleStatusValue;
  version: number;
}
