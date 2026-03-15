import { Module } from '@nestjs/common';
import {
  CREATE_VEHICLE_USE_CASE,
  DELETE_VEHICLE_USE_CASE,
  GET_VEHICLE_USE_CASE,
  LIST_VEHICLES_USE_CASE,
  RELEASE_VEHICLE_USE_CASE,
  RESERVE_VEHICLE_USE_CASE,
  SELL_VEHICLE_USE_CASE,
  UPDATE_VEHICLE_USE_CASE,
  VEHICLE_REPOSITORY,
} from './application/constants';
import { CreateVehicleUseCase } from './application/use-cases/create-vehicle.usecase';
import { DeleteVehicleUseCase } from './application/use-cases/delete-vehicle.usecase';
import { GetVehicleUseCase } from './application/use-cases/get-vehicle.usecase';
import { ListVehiclesUseCase } from './application/use-cases/list-vehicles.usecase';
import { ReleaseVehicleUseCase } from './application/use-cases/release-vehicle.usecase';
import { ReserveVehicleUseCase } from './application/use-cases/reserve-vehicle.usecase';
import { SellVehicleUseCase } from './application/use-cases/sell-vehicle.usecase';
import { UpdateVehicleUseCase } from './application/use-cases/update-vehicle.usecase';
import { PrismaVehicleRepository } from './infrastructure/persistence/prisma-vehicle.repository';
import { VehicleController } from './presentation/http/vehicle.controller';

@Module({
  controllers: [VehicleController],
  providers: [
    { provide: VEHICLE_REPOSITORY, useClass: PrismaVehicleRepository },
    { provide: CREATE_VEHICLE_USE_CASE, useClass: CreateVehicleUseCase },
    { provide: GET_VEHICLE_USE_CASE, useClass: GetVehicleUseCase },
    { provide: LIST_VEHICLES_USE_CASE, useClass: ListVehiclesUseCase },
    { provide: UPDATE_VEHICLE_USE_CASE, useClass: UpdateVehicleUseCase },
    { provide: DELETE_VEHICLE_USE_CASE, useClass: DeleteVehicleUseCase },
    { provide: RESERVE_VEHICLE_USE_CASE, useClass: ReserveVehicleUseCase },
    { provide: RELEASE_VEHICLE_USE_CASE, useClass: ReleaseVehicleUseCase },
    { provide: SELL_VEHICLE_USE_CASE, useClass: SellVehicleUseCase },
  ],
})
export class VehicleModule {}
