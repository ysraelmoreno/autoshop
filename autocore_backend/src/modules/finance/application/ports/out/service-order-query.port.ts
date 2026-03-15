export interface ServiceOrderSummary {
  id: string;
  code: string;
  clientId: string;
  total: number;
}

export interface IServiceOrderQueryPort {
  getServiceOrderSummary(
    tenantId: string,
    serviceOrderId: string,
  ): Promise<ServiceOrderSummary | null>;
}
