import type { ServiceOrderResponseDto } from '../../dto/service-order-response.dto';

export interface ICompleteServiceOrderUseCase {
  execute(serviceOrderId: string): Promise<ServiceOrderResponseDto | null>;
}
