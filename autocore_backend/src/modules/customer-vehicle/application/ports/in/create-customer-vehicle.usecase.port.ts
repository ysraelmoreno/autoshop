import type { CustomerVehicleResponseDto } from '../../dto/customer-vehicle-response.dto';
import type { CreateCustomerVehicleDto } from '../../dto/create-customer-vehicle.dto';

export interface ICreateCustomerVehicleUseCase {
  execute(dto: CreateCustomerVehicleDto): Promise<CustomerVehicleResponseDto>;
}
