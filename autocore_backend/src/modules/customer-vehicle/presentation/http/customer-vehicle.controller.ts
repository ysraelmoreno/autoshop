import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  FeatureGuard,
  RequireFeature,
} from '../../../../shared/feature-gating';
import { CreateCustomerVehicleDto } from '../../application/dto/create-customer-vehicle.dto';
import {
  CREATE_CUSTOMER_VEHICLE_USE_CASE,
  GET_CUSTOMER_VEHICLE_USE_CASE,
  LIST_CUSTOMER_VEHICLES_USE_CASE,
} from '../../application/constants';
import type { ICreateCustomerVehicleUseCase } from '../../application/ports/in/create-customer-vehicle.usecase.port';
import type { IListCustomerVehiclesUseCase } from '../../application/ports/in/list-customer-vehicles.usecase.port';
import type { IGetCustomerVehicleUseCase } from '../../application/ports/in/get-customer-vehicle.usecase.port';

@RequireFeature('CUSTOMER_VEHICLES')
@UseGuards(AuthGuard('jwt'), FeatureGuard)
@Controller('customer-vehicles')
export class CustomerVehicleController {
  constructor(
    @Inject(CREATE_CUSTOMER_VEHICLE_USE_CASE)
    private readonly createVehicle: ICreateCustomerVehicleUseCase,
    @Inject(LIST_CUSTOMER_VEHICLES_USE_CASE)
    private readonly listVehicles: IListCustomerVehiclesUseCase,
    @Inject(GET_CUSTOMER_VEHICLE_USE_CASE)
    private readonly getVehicle: IGetCustomerVehicleUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateCustomerVehicleDto) {
    return this.createVehicle.execute(dto);
  }

  @Get()
  async list(@Query('clientId') clientId: string) {
    if (!clientId) {
      return [];
    }
    return this.listVehicles.execute(clientId);
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.getVehicle.execute(id);
  }
}
