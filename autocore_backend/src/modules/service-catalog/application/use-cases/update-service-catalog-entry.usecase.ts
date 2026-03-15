import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IServiceCatalogEntryRepository } from '../../domain/repositories/service-catalog-entry.repository.interface';
import type { UpdateServiceCatalogEntryDto } from '../dto/update-service-catalog-entry.dto';
import type { IUpdateServiceCatalogEntryUseCase } from '../ports/in/update-service-catalog-entry.usecase.port';
import { toServiceCatalogEntryResponse } from '../mappers/service-catalog-entry.mapper';
import { SERVICE_CATALOG_ENTRY_REPOSITORY } from '../constants';

@Injectable()
export class UpdateServiceCatalogEntryUseCase implements IUpdateServiceCatalogEntryUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_CATALOG_ENTRY_REPOSITORY)
    private readonly repository: IServiceCatalogEntryRepository,
  ) {}

  async execute(id: string, dto: UpdateServiceCatalogEntryDto) {
    const tenantId = this.tenantContext.getTenantId();
    const entry = await this.repository.findById(tenantId, id);
    if (!entry) return null;
    const updated = entry.update(dto);
    await this.repository.save(tenantId, updated);
    return toServiceCatalogEntryResponse(updated);
  }
}
