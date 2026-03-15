import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IVehicleRepository } from '../../domain/repositories/vehicle.repository.interface';
import type { UpdateVehicleDto } from '../dto/update-vehicle.dto';
import type { IUpdateVehicleUseCase } from '../ports/in/update-vehicle.usecase.port';
import { toVehicleResponse } from '../mappers/vehicle.mapper';
import { VEHICLE_REPOSITORY } from '../constants';

@Injectable()
export class UpdateVehicleUseCase implements IUpdateVehicleUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(VEHICLE_REPOSITORY) private readonly repository: IVehicleRepository,
  ) {}

  async execute(id: string, dto: UpdateVehicleDto) {
    const tenantId = this.tenantContext.getTenantId();
    const vehicle = await this.repository.findById(tenantId, id);
    if (!vehicle) return null;
    const updated =
      dto.description !== undefined
        ? vehicle.withDescription(dto.description)
        : vehicle;
    await this.repository.save(tenantId, updated);
    return toVehicleResponse(updated);
  }
}
