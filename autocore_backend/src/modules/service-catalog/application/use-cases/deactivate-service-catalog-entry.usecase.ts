import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IServiceCatalogEntryRepository } from '../../domain/repositories/service-catalog-entry.repository.interface';
import type { IDeactivateServiceCatalogEntryUseCase } from '../ports/in/deactivate-service-catalog-entry.usecase.port';
import { toServiceCatalogEntryResponse } from '../mappers/service-catalog-entry.mapper';
import { SERVICE_CATALOG_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class DeactivateServiceCatalogEntryUseCase implements IDeactivateServiceCatalogEntryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_CATALOG_ENTRY_REPOSITORY)
    private readonly repository: IServiceCatalogEntryRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const entry = await this.repository.findById(tenantId, id);
    if (!entry) return null;
    const deactivated = entry.deactivate();
    await this.repository.save(tenantId, deactivated);
    return toServiceCatalogEntryResponse(deactivated);
  }
}
