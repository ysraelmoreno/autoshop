import { Inject, Injectable } from '@nestjs/common';
import type { ITenantRepository } from '../../domain/repositories/tenant.repository.interface';
import type { IGetTenantUseCase } from '../ports/in/get-tenant.usecase.port';
import type { TenantResponseDto } from '../dto/tenant-response.dto';
import { toTenantResponse } from '../mappers/tenant.mapper';
import { TENANT_REPOSITORY } from '../constants';

@Injectable()
export class GetTenantUseCase implements IGetTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly repository: ITenantRepository,
  ) {}

  async execute(tenantId: string): Promise<TenantResponseDto | null> {
    const tenant = await this.repository.findById(tenantId);
    if (!tenant) return null;
    return toTenantResponse(tenant);
  }
}
