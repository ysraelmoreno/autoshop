import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { VehicleAggregate } from '../../domain/aggregates/vehicle.aggregate';
import type { IVehicleRepository } from '../../domain/repositories/vehicle.repository.interface';
import type { CreateVehicleDto } from '../dto/create-vehicle.dto';
import type { ICreateVehicleUseCase } from '../ports/in/create-vehicle.usecase.port';
import { toVehicleResponse } from '../mappers/vehicle.mapper';
import { VEHICLE_REPOSITORY } from '../constants';

@Injectable()
export class CreateVehicleUseCase implements ICreateVehicleUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(VEHICLE_REPOSITORY) private readonly repository: IVehicleRepository,
  ) {}

  async execute(dto: CreateVehicleDto) {
    const tenantId = this.tenantContext.getTenantId();
    const plate = dto.plate.trim().toUpperCase();
    const existing = await this.repository.findByPlate(tenantId, plate);
    if (existing) return null;
    const vehicle = VehicleAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      plate: dto.plate,
      description: dto.description,
      branchId: dto.branchId ?? null,
    });
    await this.repository.save(tenantId, vehicle);
    return toVehicleResponse(vehicle);
  }
}
