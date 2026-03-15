import { Injectable } from '@nestjs/common';
import { Document } from '../../domain/value-objects/document.vo';
import type { ClientType } from '../../domain/value-objects/client-type.vo';
import { ClientAggregate } from '../../domain/aggregates/client.aggregate';
import type { IClientRepository } from '../../domain/repositories/client.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaClientRepository implements IClientRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(
    tenantId: string,
    id: string,
  ): Promise<ClientAggregate | null> {
    const row = await this.prisma.client.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async findByDocument(
    tenantId: string,
    documentValue: string,
  ): Promise<ClientAggregate | null> {
    const normalized = documentValue.replace(/\D/g, '');
    const row = await this.prisma.client.findFirst({
      where: { tenantId, document: normalized },
    });
    return row ? toAggregate(row) : null;
  }

  async list(tenantId: string): Promise<ClientAggregate[]> {
    const rows = await this.prisma.client.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map(toAggregate);
  }

  async save(tenantId: string, client: ClientAggregate): Promise<void> {
    const existing = await this.prisma.client.findFirst({
      where: { id: client.id, tenantId },
    });
    if (existing && existing.version !== client.version - 1) {
      throw new Error('Optimistic locking: version conflict');
    }
    const doc = client.document.toString();
    await this.prisma.client.upsert({
      where: { id: client.id },
      create: {
        id: client.id,
        tenantId,
        version: client.version,
        document: doc,
        name: client.name,
        type: client.type,
        tradeName: client.tradeName,
        email: client.email,
        phone: client.phone,
      },
      update: {
        version: client.version,
        document: doc,
        name: client.name,
        type: client.type,
        tradeName: client.tradeName,
        email: client.email,
        phone: client.phone,
      },
    });
  }

  async delete(tenantId: string, id: string): Promise<void> {
    await this.prisma.client.deleteMany({ where: { id, tenantId } });
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  document: string;
  name: string;
  type: string;
  tradeName: string | null;
  email: string | null;
  phone: string | null;
}): ClientAggregate {
  const type = row.type as ClientType;
  const document = Document.create(
    row.document,
    type === 'PJ' ? 'CNPJ' : 'CPF',
  );
  return ClientAggregate.create({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    document,
    name: row.name,
    type,
    tradeName: row.tradeName,
    email: row.email,
    phone: row.phone,
  });
}
