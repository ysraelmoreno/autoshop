import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { ClientAggregate } from '../../domain/aggregates/client.aggregate';
import type { IClientRepository } from '../../domain/repositories/client.repository.interface';
import type { UpdateClientDto } from '../dto/update-client.dto';
import type { ClientResponseDto } from '../dto/client-response.dto';
import type { IUpdateClientUseCase } from '../ports/in/update-client.usecase.port';
import { CLIENT_REPOSITORY } from '../constants';

@Injectable()
export class UpdateClientUseCase implements IUpdateClientUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(CLIENT_REPOSITORY) private readonly repository: IClientRepository,
  ) {}

  async execute(
    id: string,
    dto: UpdateClientDto,
  ): Promise<ClientResponseDto | null> {
    const tenantId = this.tenantContext.getTenantId();
    const existing = await this.repository.findById(tenantId, id);
    if (!existing) return null;
    const updated = ClientAggregate.create({
      id: existing.id,
      tenantId: existing.tenantId,
      version: existing.version + 1,
      document: existing.document,
      name: dto.name ?? existing.name,
      type: dto.type ?? existing.type,
      tradeName:
        dto.tradeName !== undefined ? dto.tradeName : existing.tradeName,
      email: dto.email !== undefined ? dto.email : existing.email,
      phone: dto.phone !== undefined ? dto.phone : existing.phone,
    });
    await this.repository.save(tenantId, updated);
    return {
      id: updated.id,
      document: updated.document.toString(),
      name: updated.name,
      type: updated.type,
      tradeName: updated.tradeName,
      email: updated.email,
      phone: updated.phone,
      version: updated.version,
    };
  }
}
