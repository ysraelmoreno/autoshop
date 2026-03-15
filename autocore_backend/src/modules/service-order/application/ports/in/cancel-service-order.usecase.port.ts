import type { ServiceOrderResponseDto } from '../../dto/service-order-response.dto';

export interface ICancelServiceOrderUseCase {
  execute(serviceOrderId: string): Promise<ServiceOrderResponseDto | null>;
}
