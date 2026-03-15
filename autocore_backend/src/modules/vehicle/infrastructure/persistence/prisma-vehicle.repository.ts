import { Injectable } from '@nestjs/common';
import { VehicleAggregate } from '../../domain/aggregates/vehicle.aggregate';
import type { VehicleStatusValue } from '../../domain/value-objects/vehicle-status.vo';
import type { IVehicleRepository } from '../../domain/repositories/vehicle.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PrismaOutboxEventBus } from '../../../../shared/infrastructure/outbox/prisma-outbox-event-bus';

@Injectable()
export class PrismaVehicleRepository implements IVehicleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(tenantId: string, id: string): Promise<VehicleAggregate | null> {
    const row = await this.prisma.vehicle.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async findByPlate(
    tenantId: string,
    plate: string,
  ): Promise<VehicleAggregate | null> {
    const normalized = plate.trim().toUpperCase();
    const row = await this.prisma.vehicle.findFirst({
      where: { tenantId, plate: normalized },
    });
    return row ? toAggregate(row) : null;
  }

  async list(tenantId: string): Promise<VehicleAggregate[]> {
    const rows = await this.prisma.vehicle.findMany({
      where: { tenantId },
      orderBy: { plate: 'asc' },
    });
    return rows.map(toAggregate);
  }

  async save(tenantId: string, vehicle: VehicleAggregate): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      if (vehicle.version === 1) {
        await tx.vehicle.create({
          data: {
            id: vehicle.id,
            tenantId,
            version: vehicle.version,
            plate: vehicle.plate,
            description: vehicle.description ?? undefined,
            branchId: vehicle.branchId,
            status: vehicle.status,
          },
        });
      } else {
        const result = await tx.vehicle.updateMany({
          where: { id: vehicle.id, tenantId, version: vehicle.version - 1 },
          data: {
            version: vehicle.version,
            plate: vehicle.plate,
            description: vehicle.description ?? undefined,
            branchId: vehicle.branchId,
            status: vehicle.status,
          },
        });
        if (result.count === 0) {
          throw new Error('Optimistic locking: version conflict');
        }
      }
      await PrismaOutboxEventBus.writeToOutbox(tx, vehicle.domainEvents);
    });
    vehicle.clearDomainEvents();
  }

  async delete(tenantId: string, id: string): Promise<void> {
    await this.prisma.vehicle.deleteMany({ where: { id, tenantId } });
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  plate: string;
  description: string | null;
  branchId: string | null;
  status: string;
}): VehicleAggregate {
  return VehicleAggregate.fromPersistence({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    plate: row.plate,
    description: row.description ?? null,
    branchId: row.branchId,
    status: row.status as VehicleStatusValue,
  });
}
