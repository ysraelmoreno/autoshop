import type { RevenueHistoryDto } from '../../dto/revenue-history.dto';

export interface IGetRevenueHistoryUseCase {
  execute(): Promise<RevenueHistoryDto>;
}
