import type { CustomerVehicleResponseDto } from '../../dto/customer-vehicle-response.dto';

export interface IListCustomerVehiclesUseCase {
  execute(clientId: string): Promise<CustomerVehicleResponseDto[]>;
}
