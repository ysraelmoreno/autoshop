import type { ServiceOrderResponseDto } from '../../dto/service-order-response.dto';

export interface IStartProgressServiceOrderUseCase {
  execute(serviceOrderId: string): Promise<ServiceOrderResponseDto | null>;
}
