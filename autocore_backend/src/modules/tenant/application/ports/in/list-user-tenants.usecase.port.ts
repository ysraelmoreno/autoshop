import type { TenantSummaryDto } from '../../dto/tenant-response.dto';

export interface IListUserTenantsUseCase {
  execute(userId: string): Promise<TenantSummaryDto[]>;
}
