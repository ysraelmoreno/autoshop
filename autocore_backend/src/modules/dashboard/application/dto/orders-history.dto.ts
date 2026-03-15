export interface OrdersMonthDto {
  month: string;
  opened: number;
  completed: number;
}

export type OrdersHistoryDto = OrdersMonthDto[];
