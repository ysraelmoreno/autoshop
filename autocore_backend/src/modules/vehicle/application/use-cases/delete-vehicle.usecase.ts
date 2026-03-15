import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IVehicleRepository } from '../../domain/repositories/vehicle.repository.interface';
import type { IDeleteVehicleUseCase } from '../ports/in/delete-vehicle.usecase.port';
import { VEHICLE_REPOSITORY } from '../constants';

@Injectable()
export class DeleteVehicleUseCase implements IDeleteVehicleUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(VEHICLE_REPOSITORY) private readonly repository: IVehicleRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const vehicle = await this.repository.findById(tenantId, id);
    if (!vehicle) return false;
    await this.repository.delete(tenantId, id);
    return true;
  }
}
