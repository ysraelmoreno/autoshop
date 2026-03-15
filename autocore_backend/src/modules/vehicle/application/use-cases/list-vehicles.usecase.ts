import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IVehicleRepository } from '../../domain/repositories/vehicle.repository.interface';
import type { IListVehiclesUseCase } from '../ports/in/list-vehicles.usecase.port';
import { toVehicleResponse } from '../mappers/vehicle.mapper';
import { VEHICLE_REPOSITORY } from '../constants';

@Injectable()
export class ListVehiclesUseCase implements IListVehiclesUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(VEHICLE_REPOSITORY) private readonly repository: IVehicleRepository,
  ) {}

  async execute() {
    const tenantId = this.tenantContext.getTenantId();
    const vehicles = await this.repository.list(tenantId);
    return vehicles.map(toVehicleResponse);
  }
}
