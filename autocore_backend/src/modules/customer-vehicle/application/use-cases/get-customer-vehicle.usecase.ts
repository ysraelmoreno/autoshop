import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { ICustomerVehicleRepository } from '../../domain/repositories/customer-vehicle.repository.interface';
import type { IGetCustomerVehicleUseCase } from '../ports/in/get-customer-vehicle.usecase.port';
import { toCustomerVehicleResponse } from '../mappers/customer-vehicle.mapper';
import { CUSTOMER_VEHICLE_REPOSITORY } from '../constants';

@Injectable()
export class GetCustomerVehicleUseCase implements IGetCustomerVehicleUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(CUSTOMER_VEHICLE_REPOSITORY)
    private readonly repository: ICustomerVehicleRepository,
  ) {}

  async execute(id: string) {
    const tenantId = this.tenantContext.getTenantId();
    const vehicle = await this.repository.findById(tenantId, id);
    return vehicle ? toCustomerVehicleResponse(vehicle) : null;
  }
}
