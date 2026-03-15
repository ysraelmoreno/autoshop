import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IVehicleRepository } from '../../domain/repositories/vehicle.repository.interface';
import type { IReleaseVehicleUseCase } from '../ports/in/release-vehicle.usecase.port';
import { toVehicleResponse } from '../mappers/vehicle.mapper';
import { VEHICLE_REPOSITORY } from '../constants';

@Injectable()
export class ReleaseVehicleUseCase implements IReleaseVehicleUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(VEHICLE_REPOSITORY) private readonly repository: IVehicleRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const vehicle = await this.repository.findById(tenantId, id);
    if (!vehicle) return null;
    const released = vehicle.release();
    await this.repository.save(tenantId, released);
    return toVehicleResponse(released);
  }
}
