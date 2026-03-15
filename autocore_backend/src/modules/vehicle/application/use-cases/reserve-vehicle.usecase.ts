import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IVehicleRepository } from '../../domain/repositories/vehicle.repository.interface';
import type { IReserveVehicleUseCase } from '../ports/in/reserve-vehicle.usecase.port';
import { toVehicleResponse } from '../mappers/vehicle.mapper';
import { VEHICLE_REPOSITORY } from '../constants';

@Injectable()
export class ReserveVehicleUseCase implements IReserveVehicleUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(VEHICLE_REPOSITORY) private readonly repository: IVehicleRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const vehicle = await this.repository.findById(tenantId, id);
    if (!vehicle) return null;
    const reserved = vehicle.reserve();
    await this.repository.save(tenantId, reserved);
    return toVehicleResponse(reserved);
  }
}
