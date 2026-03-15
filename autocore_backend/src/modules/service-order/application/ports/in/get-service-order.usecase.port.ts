import type { ServiceOrderResponseDto } from '../../dto/service-order-response.dto';

export interface IGetServiceOrderUseCase {
  execute(serviceOrderId: string): Promise<ServiceOrderResponseDto | null>;
}
