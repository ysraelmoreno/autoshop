export interface OrderStatusItemDto {
  status: string;
  count: number;
}

export type OrderStatusDistributionDto = OrderStatusItemDto[];
