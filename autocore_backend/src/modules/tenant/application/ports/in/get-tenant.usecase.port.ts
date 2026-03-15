import type { TenantResponseDto } from '../../dto/tenant-response.dto';

export interface IGetTenantUseCase {
  execute(tenantId: string): Promise<TenantResponseDto | null>;
}
