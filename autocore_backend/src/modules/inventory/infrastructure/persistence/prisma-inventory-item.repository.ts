import { Injectable } from '@nestjs/common';
import { InventoryItemAggregate } from '../../domain/aggregates/inventory-item.aggregate';
import type { IInventoryItemRepository } from '../../domain/repositories/inventory-item.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PrismaOutboxEventBus } from '../../../../shared/infrastructure/outbox/prisma-outbox-event-bus';

@Injectable()
export class PrismaInventoryItemRepository implements IInventoryItemRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(
    tenantId: string,
    id: string,
  ): Promise<InventoryItemAggregate | null> {
    const row = await this.prisma.inventoryItem.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async findBySku(
    tenantId: string,
    sku: string,
  ): Promise<InventoryItemAggregate | null> {
    const row = await this.prisma.inventoryItem.findFirst({
      where: { tenantId, sku },
    });
    return row ? toAggregate(row) : null;
  }

  async list(tenantId: string): Promise<InventoryItemAggregate[]> {
    const rows = await this.prisma.inventoryItem.findMany({
      where: { tenantId },
      orderBy: { sku: 'asc' },
    });
    return rows.map(toAggregate);
  }

  async save(tenantId: string, item: InventoryItemAggregate): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      if (item.version === 1) {
        await tx.inventoryItem.create({
          data: {
            id: item.id,
            tenantId,
            version: item.version,
            sku: item.sku,
            name: item.name,
            branchId: item.branchId,
            availableQuantity: item.availableQuantity,
            reservedQuantity: item.reservedQuantity,
          },
        });
      } else {
        const result = await tx.inventoryItem.updateMany({
          where: { id: item.id, tenantId, version: item.version - 1 },
          data: {
            version: item.version,
            sku: item.sku,
            name: item.name,
            branchId: item.branchId,
            availableQuantity: item.availableQuantity,
            reservedQuantity: item.reservedQuantity,
          },
        });
        if (result.count === 0) {
          throw new Error('Optimistic locking: version conflict');
        }
      }
      await PrismaOutboxEventBus.writeToOutbox(tx, item.domainEvents);
    });
    item.clearDomainEvents();
  }

  async delete(tenantId: string, id: string): Promise<void> {
    await this.prisma.inventoryItem.deleteMany({ where: { id, tenantId } });
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  sku: string;
  name: string;
  branchId: string | null;
  availableQuantity: number;
  reservedQuantity: number;
}): InventoryItemAggregate {
  return InventoryItemAggregate.fromPersistence({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    sku: row.sku,
    name: row.name,
    branchId: row.branchId,
    availableQuantity: row.availableQuantity,
    reservedQuantity: row.reservedQuantity,
  });
}
