import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IClientRepository } from '../../domain/repositories/client.repository.interface';
import type { ClientResponseDto } from '../dto/client-response.dto';
import type { IGetClientUseCase } from '../ports/in/get-client.usecase.port';
import { CLIENT_REPOSITORY } from '../constants';

@Injectable()
export class GetClientUseCase implements IGetClientUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(CLIENT_REPOSITORY) private readonly repository: IClientRepository,
  ) {}

  async execute(id: string): Promise<ClientResponseDto | null> {
    const tenantId = this.tenantContext.getTenantId();
    const client = await this.repository.findById(tenantId, id);
    if (!client) return null;
    return {
      id: client.id,
      document: client.document.toString(),
      name: client.name,
      type: client.type,
      tradeName: client.tradeName,
      email: client.email,
      phone: client.phone,
      version: client.version,
    };
  }
}
