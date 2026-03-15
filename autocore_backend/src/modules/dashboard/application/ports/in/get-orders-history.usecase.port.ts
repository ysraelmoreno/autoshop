import type { OrdersHistoryDto } from '../../dto/orders-history.dto';

export interface IGetOrdersHistoryUseCase {
  execute(): Promise<OrdersHistoryDto>;
}
