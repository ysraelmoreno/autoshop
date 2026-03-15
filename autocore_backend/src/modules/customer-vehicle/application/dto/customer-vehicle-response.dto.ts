export interface CustomerVehicleResponseDto {
  id: string;
  clientId: string;
  plate: string;
  brand: string;
  model: string;
  year: number;
  color: string | null;
  mileage: number | null;
  vin: string | null;
  version: number;
}
