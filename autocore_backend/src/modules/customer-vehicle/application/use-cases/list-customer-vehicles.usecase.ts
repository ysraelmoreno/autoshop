import { Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { ICustomerVehicleRepository } from '../../domain/repositories/customer-vehicle.repository.interface';
import type { IListCustomerVehiclesUseCase } from '../ports/in/list-customer-vehicles.usecase.port';
import { toCustomerVehicleResponse } from '../mappers/customer-vehicle.mapper';
import { CUSTOMER_VEHICLE_REPOSITORY } from '../constants';

@Injectable()
export class ListCustomerVehiclesUseCase
  implements IListCustomerVehiclesUseCase
{
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(CUSTOMER_VEHICLE_REPOSITORY)
    private readonly repository: ICustomerVehicleRepository,
  ) {}

  async execute(clientId: string) {
    const tenantId = this.tenantContext.getTenantId();
    const vehicles = await this.repository.listByClient(tenantId, clientId);
    return vehicles.map(toCustomerVehicleResponse);
  }
}
