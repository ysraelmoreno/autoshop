import type { ServiceOrderResponseDto } from '../../dto/service-order-response.dto';

export interface ListServiceOrdersOptions {
  limit?: number;
  clientId?: string;
}

export interface IListServiceOrdersUseCase {
  execute(options?: ListServiceOrdersOptions): Promise<ServiceOrderResponseDto[]>;
}
