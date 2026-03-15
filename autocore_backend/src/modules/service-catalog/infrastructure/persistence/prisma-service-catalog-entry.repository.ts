import { Injectable } from '@nestjs/common';
import { ServiceCatalogEntryAggregate } from '../../domain/aggregates/service-catalog-entry.aggregate';
import type { IServiceCatalogEntryRepository } from '../../domain/repositories/service-catalog-entry.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PrismaOutboxEventBus } from '../../../../shared/infrastructure/outbox/prisma-outbox-event-bus';

@Injectable()
export class PrismaServiceCatalogEntryRepository implements IServiceCatalogEntryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(tenantId: string, id: string): Promise<ServiceCatalogEntryAggregate | null> {
    const row = await this.prisma.serviceCatalogEntry.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async list(tenantId: string): Promise<ServiceCatalogEntryAggregate[]> {
    const rows = await this.prisma.serviceCatalogEntry.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
    return rows.map(toAggregate);
  }

  async save(tenantId: string, entry: ServiceCatalogEntryAggregate): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      if (entry.version === 1) {
        await tx.serviceCatalogEntry.create({
          data: {
            id: entry.id,
            tenantId,
            version: entry.version,
            name: entry.name,
            description: entry.description,
            defaultPrice: entry.defaultPrice,
            category: entry.category,
            estimatedMinutes: entry.estimatedMinutes,
            isActive: entry.isActive,
          },
        });
      } else {
        const result = await tx.serviceCatalogEntry.updateMany({
          where: { id: entry.id, tenantId, version: entry.version - 1 },
          data: {
            version: entry.version,
            name: entry.name,
            description: entry.description,
            defaultPrice: entry.defaultPrice,
            category: entry.category,
            estimatedMinutes: entry.estimatedMinutes,
            isActive: entry.isActive,
          },
        });
        if (result.count === 0) {
          throw new Error('Optimistic locking: version conflict');
        }
      }
      await PrismaOutboxEventBus.writeToOutbox(tx, entry.domainEvents);
    });
    entry.clearDomainEvents();
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  name: string;
  description: string | null;
  defaultPrice: number;
  category: string | null;
  estimatedMinutes: number | null;
  isActive: boolean;
}): ServiceCatalogEntryAggregate {
  return ServiceCatalogEntryAggregate.fromPersistence({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    name: row.name,
    description: row.description,
    defaultPrice: row.defaultPrice,
    category: row.category,
    estimatedMinutes: row.estimatedMinutes,
    isActive: row.isActive,
  });
}
