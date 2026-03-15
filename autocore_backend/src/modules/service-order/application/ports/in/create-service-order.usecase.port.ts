import type { CreateServiceOrderDto } from '../../dto/create-service-order.dto';
import type { ServiceOrderResponseDto } from '../../dto/service-order-response.dto';

export interface ICreateServiceOrderUseCase {
  execute(dto: CreateServiceOrderDto): Promise<ServiceOrderResponseDto>;
}
