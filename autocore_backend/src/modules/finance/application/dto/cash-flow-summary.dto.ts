export interface CashFlowDataPointDto {
  date: string;
  revenue: number;
  expense: number;
}

export interface CashFlowSummaryDto {
  dataPoints: CashFlowDataPointDto[];
  totalRevenue: number;
  totalExpenses: number;
}
