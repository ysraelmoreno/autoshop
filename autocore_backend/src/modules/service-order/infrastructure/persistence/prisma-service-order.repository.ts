import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { ServiceOrderStatusValue } from '../../domain/value-objects/service-order-status.vo';
import type { FuelLevelValue } from '../../domain/value-objects/fuel-level.vo';
import type { InspectionData } from '../../domain/value-objects/inspection.vo';
import type { AttachmentData } from '../../domain/value-objects/attachment.vo';
import {
  ServiceOrderItem,
  type ItemType,
} from '../../domain/entities/service-order-item.entity';
import { ServiceOrderAggregate } from '../../domain/aggregates/service-order.aggregate';
import type {
  IServiceOrderRepository,
  ServiceOrderListOptions,
} from '../../domain/repositories/service-order.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PrismaOutboxEventBus } from '../../../../shared/infrastructure/outbox/prisma-outbox-event-bus';

@Injectable()
export class PrismaServiceOrderRepository implements IServiceOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(
    tenantId: string,
    id: string,
  ): Promise<ServiceOrderAggregate | null> {
    const row = await this.prisma.serviceOrder.findFirst({
      where: { id, tenantId },
      include: { items: true },
    });
    return row ? toAggregate(row) : null;
  }

  async nextCode(tenantId: string): Promise<string> {
    const last = await this.prisma.serviceOrder.findFirst({
      where: { tenantId },
      orderBy: { code: 'desc' },
      select: { code: true },
    });

    if (!last) return 'OS-000001';

    const seq = parseInt(last.code.replace('OS-', ''), 10);
    return `OS-${String(seq + 1).padStart(6, '0')}`;
  }

  async save(tenantId: string, order: ServiceOrderAggregate): Promise<void> {
    const items = order.getItems();
    await this.prisma.$transaction(async (tx) => {
      const orderData = {
        clientId: order.clientId,
        vehicleId: order.vehicleId,
        assignedEmployeeId: order.assignedEmployeeId,
        createdByEmployeeId: order.createdByEmployeeId,
        branchId: order.branchId,
        status: order.status,
        complaint: order.complaint,
        initialDiagnosis: order.initialDiagnosis,
        odometer: order.odometer,
        fuelLevel: order.fuelLevel,
        requestedAt: order.requestedAt,
        expectedDeliveryAt: order.expectedDeliveryAt,
        notes: order.notes,
        inspection: order.inspection
          ? (JSON.parse(JSON.stringify(order.inspection)) as Prisma.InputJsonValue)
          : Prisma.DbNull,
        attachments: order.attachments
          ? (JSON.parse(JSON.stringify(order.attachments)) as Prisma.InputJsonValue)
          : Prisma.DbNull,
        discount: order.discount,
        approvedBy: order.approvedBy,
        approvalChannel: order.approvalChannel,
        approvedAt: order.approvedAt,
      };

      if (order.version === 1) {
        await tx.serviceOrder.create({
          data: {
            id: order.id,
            tenantId,
            version: order.version,
            code: order.code,
            ...orderData,
          },
        });
      } else {
        const result = await tx.serviceOrder.updateMany({
          where: { id: order.id, tenantId, version: order.version - 1 },
          data: {
            version: order.version,
            ...orderData,
          },
        });
        if (result.count === 0) {
          throw new Error('Optimistic locking: version conflict');
        }
      }

      const existingItems = await tx.serviceOrderItem.findMany({
        where: { serviceOrderId: order.id },
      });
      const existingIds = new Set(existingItems.map((i) => i.id));

      for (const item of items) {
        const data = {
          serviceOrderId: order.id,
          description: item.description,
          type: item.type,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          inventoryItemId: item.inventoryItemId || undefined,
          serviceId: item.serviceId || undefined,
          productId: item.productId || undefined,
        };
        if (existingIds.has(item.id)) {
          await tx.serviceOrderItem.update({
            where: { id: item.id },
            data,
          });
        } else {
          await tx.serviceOrderItem.create({
            data: { id: item.id, ...data },
          });
        }
      }

      const currentIds = new Set(items.map((i) => i.id));
      for (const ex of existingItems) {
        if (!currentIds.has(ex.id)) {
          await tx.serviceOrderItem.delete({ where: { id: ex.id } });
        }
      }

      await PrismaOutboxEventBus.writeToOutbox(tx, order.domainEvents);
    });
    order.clearDomainEvents();
  }

  async list(
    tenantId: string,
    options?: ServiceOrderListOptions,
  ): Promise<ServiceOrderAggregate[]> {
    const where: { tenantId: string; clientId?: string } = { tenantId };
    if (options?.clientId) {
      where.clientId = options.clientId;
    }

    const rows = await this.prisma.serviceOrder.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: 'desc' },
      ...(options?.limit ? { take: options.limit } : {}),
    });
    return rows.map(toAggregate);
  }
}

interface ServiceOrderRow {
  id: string;
  tenantId: string;
  version: number;
  code: string;
  clientId: string;
  vehicleId: string;
  assignedEmployeeId: string | null;
  createdByEmployeeId: string | null;
  branchId: string | null;
  status: string;
  complaint: string | null;
  initialDiagnosis: string | null;
  odometer: number | null;
  fuelLevel: string | null;
  requestedAt: Date | null;
  expectedDeliveryAt: Date | null;
  notes: string | null;
  inspection: unknown;
  attachments: unknown;
  discount: number;
  approvedBy: string | null;
  approvalChannel: string | null;
  approvedAt: Date | null;
  createdAt: Date;
  items: Array<{
    id: string;
    description: string;
    type: string;
    quantity: number;
    unitPrice: number;
    inventoryItemId: string | null;
    serviceId: string | null;
    productId: string | null;
  }>;
}

function toAggregate(row: ServiceOrderRow): ServiceOrderAggregate {
  const items = row.items.map((i) =>
    ServiceOrderItem.create({
      id: i.id,
      description: i.description,
      type: i.type as ItemType,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      inventoryItemId: i.inventoryItemId,
      serviceId: i.serviceId,
      productId: i.productId,
    }),
  );

  return ServiceOrderAggregate.fromPersistence({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    code: row.code,
    clientId: row.clientId,
    vehicleId: row.vehicleId,
    assignedEmployeeId: row.assignedEmployeeId,
    createdByEmployeeId: row.createdByEmployeeId,
    branchId: row.branchId,
    status: row.status as ServiceOrderStatusValue,
    complaint: row.complaint,
    initialDiagnosis: row.initialDiagnosis,
    odometer: row.odometer,
    fuelLevel: row.fuelLevel as FuelLevelValue | null,
    requestedAt: row.requestedAt,
    expectedDeliveryAt: row.expectedDeliveryAt,
    notes: row.notes,
    inspection: row.inspection as InspectionData | null,
    attachments: row.attachments as AttachmentData[] | null,
    discount: row.discount,
    approvedBy: row.approvedBy,
    approvalChannel: row.approvalChannel,
    approvedAt: row.approvedAt,
    createdAt: row.createdAt,
    items,
  });
}
