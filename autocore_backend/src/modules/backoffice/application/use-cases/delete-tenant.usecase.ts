import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { ITenantRepository } from '../../../tenant/domain/repositories/tenant.repository.interface';
import type { IDeleteTenantUseCase } from '../ports/in/delete-tenant.usecase.port';
import { TENANT_REPOSITORY } from '../../../tenant/application/constants';

@Injectable()
export class DeleteTenantUseCase implements IDeleteTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: ITenantRepository,
  ) {}

  async execute(tenantId: string): Promise<void> {
    const tenant = await this.tenantRepository.findById(tenantId);
    if (!tenant) {
      throw new NotFoundException(`Tenant ${tenantId} not found`);
    }
    await this.tenantRepository.delete(tenantId);
  }
}
