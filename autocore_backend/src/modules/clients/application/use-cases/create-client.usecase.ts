import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { ClientAggregate } from '../../domain/aggregates/client.aggregate';
import type { IClientRepository } from '../../domain/repositories/client.repository.interface';
import { Document } from '../../domain/value-objects/document.vo';
import type { CreateClientDto } from '../dto/create-client.dto';
import type { ClientResponseDto } from '../dto/client-response.dto';
import type { ICreateClientUseCase } from '../ports/in/create-client.usecase.port';
import { CLIENT_REPOSITORY } from '../constants';
import { randomUUID } from 'node:crypto';

@Injectable()
export class CreateClientUseCase implements ICreateClientUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(CLIENT_REPOSITORY) private readonly repository: IClientRepository,
  ) {}

  async execute(dto: CreateClientDto): Promise<ClientResponseDto> {
    const tenantId = this.tenantContext.getTenantId();
    const docType = dto.type === 'PJ' ? 'CNPJ' : 'CPF';
    const document = Document.create(dto.document, docType);
    const existing = await this.repository.findByDocument(
      tenantId,
      document.toString(),
    );
    if (existing) {
      throw new Error('Client with this document already exists');
    }
    const client = ClientAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      document,
      name: dto.name,
      type: dto.type,
      tradeName: dto.tradeName ?? null,
      email: dto.email ?? null,
      phone: dto.phone ?? null,
    });
    await this.repository.save(tenantId, client);
    return toResponse(client);
  }
}

function toResponse(c: ClientAggregate): ClientResponseDto {
  return {
    id: c.id,
    document: c.document.toString(),
    name: c.name,
    type: c.type,
    tradeName: c.tradeName,
    email: c.email,
    phone: c.phone,
    version: c.version,
  };
}
