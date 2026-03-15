import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IClientRepository } from '../../domain/repositories/client.repository.interface';
import type { ClientResponseDto } from '../dto/client-response.dto';
import type { IListClientsUseCase } from '../ports/in/list-clients.usecase.port';
import { CLIENT_REPOSITORY } from '../constants';

@Injectable()
export class ListClientsUseCase implements IListClientsUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(CLIENT_REPOSITORY) private readonly repository: IClientRepository,
  ) {}

  async execute(): Promise<ClientResponseDto[]> {
    const tenantId = this.tenantContext.getTenantId();
    const clients = await this.repository.list(tenantId);
    return clients.map((c) => ({
      id: c.id,
      document: c.document.toString(),
      name: c.name,
      type: c.type,
      tradeName: c.tradeName,
      email: c.email,
      phone: c.phone,
      version: c.version,
    }));
  }
}
