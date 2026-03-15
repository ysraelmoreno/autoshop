import type { CustomerVehicleResponseDto } from '../../dto/customer-vehicle-response.dto';

export interface IGetCustomerVehicleUseCase {
  execute(id: string): Promise<CustomerVehicleResponseDto | null>;
}
