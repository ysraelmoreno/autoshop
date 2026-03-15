import { Injectable } from '@nestjs/common';
import { ProductCatalogEntryAggregate } from '../../domain/aggregates/product-catalog-entry.aggregate';
import type { IProductCatalogEntryRepository } from '../../domain/repositories/product-catalog-entry.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PrismaOutboxEventBus } from '../../../../shared/infrastructure/outbox/prisma-outbox-event-bus';

@Injectable()
export class PrismaProductCatalogEntryRepository implements IProductCatalogEntryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(tenantId: string, id: string): Promise<ProductCatalogEntryAggregate | null> {
    const row = await this.prisma.productCatalogEntry.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async list(tenantId: string): Promise<ProductCatalogEntryAggregate[]> {
    const rows = await this.prisma.productCatalogEntry.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
    return rows.map(toAggregate);
  }

  async save(tenantId: string, entry: ProductCatalogEntryAggregate): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      if (entry.version === 1) {
        await tx.productCatalogEntry.create({
          data: {
            id: entry.id,
            tenantId,
            version: entry.version,
            name: entry.name,
            description: entry.description,
            sku: entry.sku,
            defaultPrice: entry.defaultPrice,
            category: entry.category,
            brand: entry.brand,
            isActive: entry.isActive,
          },
        });
      } else {
        const result = await tx.productCatalogEntry.updateMany({
          where: { id: entry.id, tenantId, version: entry.version - 1 },
          data: {
            version: entry.version,
            name: entry.name,
            description: entry.description,
            sku: entry.sku,
            defaultPrice: entry.defaultPrice,
            category: entry.category,
            brand: entry.brand,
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
  sku: string | null;
  defaultPrice: number;
  category: string | null;
  brand: string | null;
  isActive: boolean;
}): ProductCatalogEntryAggregate {
  return ProductCatalogEntryAggregate.fromPersistence({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    name: row.name,
    description: row.description,
    sku: row.sku,
    defaultPrice: row.defaultPrice,
    category: row.category,
    brand: row.brand,
    isActive: row.isActive,
  });
}
