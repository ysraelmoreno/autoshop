import type { OrderStatusDistributionDto } from '../../dto/order-status-distribution.dto';

export interface IGetOrderStatusDistributionUseCase {
  execute(): Promise<OrderStatusDistributionDto>;
}
