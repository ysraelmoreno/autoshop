import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import { CustomerVehicleAggregate } from '../../domain/aggregates/customer-vehicle.aggregate';
import type { ICustomerVehicleRepository } from '../../domain/repositories/customer-vehicle.repository.interface';
import type { CreateCustomerVehicleDto } from '../dto/create-customer-vehicle.dto';
import type { ICreateCustomerVehicleUseCase } from '../ports/in/create-customer-vehicle.usecase.port';
import { toCustomerVehicleResponse } from '../mappers/customer-vehicle.mapper';
import { CUSTOMER_VEHICLE_REPOSITORY } from '../constants';

@Injectable()
export class CreateCustomerVehicleUseCase
  implements ICreateCustomerVehicleUseCase
{
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(CUSTOMER_VEHICLE_REPOSITORY)
    private readonly repository: ICustomerVehicleRepository,
  ) {}

  async execute(dto: CreateCustomerVehicleDto) {
    const tenantId = this.tenantContext.getTenantId();
    const vehicle = CustomerVehicleAggregate.create({
      id: randomUUID(),
      tenantId,
      version: 1,
      clientId: dto.clientId,
      plate: dto.plate,
      brand: dto.brand,
      model: dto.model,
      year: dto.year,
      color: dto.color,
      mileage: dto.mileage,
      vin: dto.vin,
    });
    await this.repository.save(tenantId, vehicle);
    return toCustomerVehicleResponse(vehicle);
  }
}
