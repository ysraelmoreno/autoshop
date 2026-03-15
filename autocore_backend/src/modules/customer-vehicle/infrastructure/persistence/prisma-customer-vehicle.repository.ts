import { Injectable } from '@nestjs/common';
import { CustomerVehicleAggregate } from '../../domain/aggregates/customer-vehicle.aggregate';
import type { ICustomerVehicleRepository } from '../../domain/repositories/customer-vehicle.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaCustomerVehicleRepository
  implements ICustomerVehicleRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async findById(
    tenantId: string,
    id: string,
  ): Promise<CustomerVehicleAggregate | null> {
    const row = await this.prisma.customerVehicle.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async listByClient(
    tenantId: string,
    clientId: string,
  ): Promise<CustomerVehicleAggregate[]> {
    const rows = await this.prisma.customerVehicle.findMany({
      where: { tenantId, clientId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toAggregate);
  }

  async save(
    tenantId: string,
    vehicle: CustomerVehicleAggregate,
  ): Promise<void> {
    await this.prisma.customerVehicle.upsert({
      where: { id: vehicle.id },
      create: {
        id: vehicle.id,
        tenantId,
        version: vehicle.version,
        clientId: vehicle.clientId,
        plate: vehicle.plate,
        brand: vehicle.brand,
        model: vehicle.model,
        year: vehicle.year,
        color: vehicle.color,
        mileage: vehicle.mileage,
        vin: vehicle.vin,
      },
      update: {
        version: vehicle.version,
        clientId: vehicle.clientId,
        plate: vehicle.plate,
        brand: vehicle.brand,
        model: vehicle.model,
        year: vehicle.year,
        color: vehicle.color,
        mileage: vehicle.mileage,
        vin: vehicle.vin,
      },
    });
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  clientId: string;
  plate: string;
  brand: string;
  model: string;
  year: number;
  color: string | null;
  mileage: number | null;
  vin: string | null;
}): CustomerVehicleAggregate {
  return CustomerVehicleAggregate.fromPersistence(row);
}
