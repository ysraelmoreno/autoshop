import { Inject, Injectable } from '@nestjs/common';
import type { ITenantRepository } from '../../../tenant/domain/repositories/tenant.repository.interface';
import type { TenantAggregate } from '../../../tenant/domain/aggregates/tenant.aggregate';
import type { IListAllTenantsUseCase } from '../ports/in/list-all-tenants.usecase.port';
import { TENANT_REPOSITORY } from '../../../tenant/application/constants';

@Injectable()
export class ListAllTenantsUseCase implements IListAllTenantsUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: ITenantRepository,
  ) {}

  async execute(): Promise<TenantAggregate[]> {
    return this.tenantRepository.findAll();
  }
}
