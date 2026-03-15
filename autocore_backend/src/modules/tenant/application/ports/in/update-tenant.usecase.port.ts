import type { UpdateTenantDto } from '../../dto/update-tenant.dto';
import type { TenantResponseDto } from '../../dto/tenant-response.dto';

export interface IUpdateTenantUseCase {
  execute(
    tenantId: string,
    dto: UpdateTenantDto,
  ): Promise<TenantResponseDto | null>;
}
