import type { AddItemDto } from '../../dto/add-item.dto';
import type { ServiceOrderResponseDto } from '../../dto/service-order-response.dto';

export interface IAddItemServiceOrderUseCase {
  execute(
    serviceOrderId: string,
    dto: AddItemDto,
  ): Promise<ServiceOrderResponseDto | null>;
}
