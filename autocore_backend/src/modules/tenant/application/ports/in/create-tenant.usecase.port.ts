import type { CreateTenantDto } from '../../dto/create-tenant.dto';
import type { TenantResponseDto } from '../../dto/tenant-response.dto';

export interface ICreateTenantUseCase {
  execute(dto: CreateTenantDto): Promise<TenantResponseDto>;
}
