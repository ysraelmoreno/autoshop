import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  FeatureGuard,
  RequireFeature,
} from '../../../../shared/feature-gating';
import { CreateVehicleDto } from '../../application/dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../../application/dto/update-vehicle.dto';
import {
  CREATE_VEHICLE_USE_CASE,
  DELETE_VEHICLE_USE_CASE,
  GET_VEHICLE_USE_CASE,
  LIST_VEHICLES_USE_CASE,
  RELEASE_VEHICLE_USE_CASE,
  RESERVE_VEHICLE_USE_CASE,
  SELL_VEHICLE_USE_CASE,
  UPDATE_VEHICLE_USE_CASE,
} from '../../application/constants';
import type { ICreateVehicleUseCase } from '../../application/ports/in/create-vehicle.usecase.port';
import type { IDeleteVehicleUseCase } from '../../application/ports/in/delete-vehicle.usecase.port';
import type { IGetVehicleUseCase } from '../../application/ports/in/get-vehicle.usecase.port';
import type { IListVehiclesUseCase } from '../../application/ports/in/list-vehicles.usecase.port';
import type { IReleaseVehicleUseCase } from '../../application/ports/in/release-vehicle.usecase.port';
import type { IReserveVehicleUseCase } from '../../application/ports/in/reserve-vehicle.usecase.port';
import type { ISellVehicleUseCase } from '../../application/ports/in/sell-vehicle.usecase.port';
import type { IUpdateVehicleUseCase } from '../../application/ports/in/update-vehicle.usecase.port';

@RequireFeature('VEHICLE_STOCK')
@UseGuards(AuthGuard('jwt'), FeatureGuard)
@Controller('vehicles')
export class VehicleController {
  constructor(
    @Inject(CREATE_VEHICLE_USE_CASE)
    private readonly create: ICreateVehicleUseCase,
    @Inject(GET_VEHICLE_USE_CASE)
    private readonly get: IGetVehicleUseCase,
    @Inject(LIST_VEHICLES_USE_CASE)
    private readonly list: IListVehiclesUseCase,
    @Inject(UPDATE_VEHICLE_USE_CASE)
    private readonly update: IUpdateVehicleUseCase,
    @Inject(DELETE_VEHICLE_USE_CASE)
    private readonly deleteVehicle: IDeleteVehicleUseCase,
    @Inject(RESERVE_VEHICLE_USE_CASE)
    private readonly reserve: IReserveVehicleUseCase,
    @Inject(RELEASE_VEHICLE_USE_CASE)
    private readonly release: IReleaseVehicleUseCase,
    @Inject(SELL_VEHICLE_USE_CASE)
    private readonly sell: ISellVehicleUseCase,
  ) {}

  @Post()
  async createVehicle(@Body() dto: CreateVehicleDto) {
    return this.create.execute(dto);
  }

  @Get()
  async listVehicles() {
    return this.list.execute();
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.get.execute(id);
  }

  @Patch(':id')
  async updateVehicle(@Param('id') id: string, @Body() dto: UpdateVehicleDto) {
    return this.update.execute(id, dto);
  }

  @Post(':id/reserve')
  async reserveVehicle(@Param('id') id: string) {
    return this.reserve.execute(id);
  }

  @Post(':id/release')
  async releaseVehicle(@Param('id') id: string) {
    return this.release.execute(id);
  }

  @Post(':id/sell')
  async sellVehicle(@Param('id') id: string) {
    return this.sell.execute(id);
  }

  @Delete(':id')
  async deleteById(@Param('id') id: string) {
    return this.deleteVehicle.execute(id);
  }
}
