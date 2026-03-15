import { Module } from '@nestjs/common';
import {
  CREATE_CUSTOMER_VEHICLE_USE_CASE,
  CUSTOMER_VEHICLE_REPOSITORY,
  GET_CUSTOMER_VEHICLE_USE_CASE,
  LIST_CUSTOMER_VEHICLES_USE_CASE,
} from './application/constants';
import { CreateCustomerVehicleUseCase } from './application/use-cases/create-customer-vehicle.usecase';
import { ListCustomerVehiclesUseCase } from './application/use-cases/list-customer-vehicles.usecase';
import { GetCustomerVehicleUseCase } from './application/use-cases/get-customer-vehicle.usecase';
import { PrismaCustomerVehicleRepository } from './infrastructure/persistence/prisma-customer-vehicle.repository';
import { CustomerVehicleController } from './presentation/http/customer-vehicle.controller';

@Module({
  controllers: [CustomerVehicleController],
  providers: [
    {
      provide: CUSTOMER_VEHICLE_REPOSITORY,
      useClass: PrismaCustomerVehicleRepository,
    },
    {
      provide: CREATE_CUSTOMER_VEHICLE_USE_CASE,
      useClass: CreateCustomerVehicleUseCase,
    },
    {
      provide: LIST_CUSTOMER_VEHICLES_USE_CASE,
      useClass: ListCustomerVehiclesUseCase,
    },
    {
      provide: GET_CUSTOMER_VEHICLE_USE_CASE,
      useClass: GetCustomerVehicleUseCase,
    },
  ],
  exports: [CUSTOMER_VEHICLE_REPOSITORY],
})
export class CustomerVehicleModule {}
