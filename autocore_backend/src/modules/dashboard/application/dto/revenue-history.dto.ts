export interface RevenueMonthDto {
  month: string;
  revenue: number;
}

export type RevenueHistoryDto = RevenueMonthDto[];
