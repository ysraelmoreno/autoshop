import type { TenantAggregate } from '../../../../tenant/domain/aggregates/tenant.aggregate';

export interface IListAllTenantsUseCase {
  execute(): Promise<TenantAggregate[]>;
}
