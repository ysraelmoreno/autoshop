import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IVehicleRepository } from '../../domain/repositories/vehicle.repository.interface';
import type { ISellVehicleUseCase } from '../ports/in/sell-vehicle.usecase.port';
import { toVehicleResponse } from '../mappers/vehicle.mapper';
import { VEHICLE_REPOSITORY } from '../constants';

/**
 * US-015/016: Sell vehicle. Domain event (VehicleSold) is collected by the
 * aggregate and persisted atomically by the repository (Outbox Pattern).
 */
@Injectable()
export class SellVehicleUseCase implements ISellVehicleUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(VEHICLE_REPOSITORY) private readonly repository: IVehicleRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const vehicle = await this.repository.findById(tenantId, id);
    if (!vehicle) return null;
    const sold = vehicle.sell();
    await this.repository.save(tenantId, sold);
    return toVehicleResponse(sold);
  }
}
