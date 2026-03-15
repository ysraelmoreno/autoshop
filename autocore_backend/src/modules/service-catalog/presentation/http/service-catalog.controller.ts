import {
  Body,
  Controller,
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
import { CreateServiceCatalogEntryDto } from '../../application/dto/create-service-catalog-entry.dto';
import { UpdateServiceCatalogEntryDto } from '../../application/dto/update-service-catalog-entry.dto';
import {
  CREATE_SERVICE_CATALOG_ENTRY_USE_CASE,
  DEACTIVATE_SERVICE_CATALOG_ENTRY_USE_CASE,
  GET_SERVICE_CATALOG_ENTRY_USE_CASE,
  LIST_SERVICE_CATALOG_ENTRIES_USE_CASE,
  UPDATE_SERVICE_CATALOG_ENTRY_USE_CASE,
} from '../../application/constants';
import type { ICreateServiceCatalogEntryUseCase } from '../../application/ports/in/create-service-catalog-entry.usecase.port';
import type { IDeactivateServiceCatalogEntryUseCase } from '../../application/ports/in/deactivate-service-catalog-entry.usecase.port';
import type { IGetServiceCatalogEntryUseCase } from '../../application/ports/in/get-service-catalog-entry.usecase.port';
import type { IListServiceCatalogEntriesUseCase } from '../../application/ports/in/list-service-catalog-entries.usecase.port';
import type { IUpdateServiceCatalogEntryUseCase } from '../../application/ports/in/update-service-catalog-entry.usecase.port';

@RequireFeature('SERVICE_ORDERS')
@UseGuards(AuthGuard('jwt'), FeatureGuard)
@Controller('services')
export class ServiceCatalogController {
  constructor(
    @Inject(CREATE_SERVICE_CATALOG_ENTRY_USE_CASE)
    private readonly createUc: ICreateServiceCatalogEntryUseCase,
    @Inject(GET_SERVICE_CATALOG_ENTRY_USE_CASE)
    private readonly getUc: IGetServiceCatalogEntryUseCase,
    @Inject(LIST_SERVICE_CATALOG_ENTRIES_USE_CASE)
    private readonly listUc: IListServiceCatalogEntriesUseCase,
    @Inject(UPDATE_SERVICE_CATALOG_ENTRY_USE_CASE)
    private readonly updateUc: IUpdateServiceCatalogEntryUseCase,
    @Inject(DEACTIVATE_SERVICE_CATALOG_ENTRY_USE_CASE)
    private readonly deactivateUc: IDeactivateServiceCatalogEntryUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateServiceCatalogEntryDto) {
    return this.createUc.execute(dto);
  }

  @Get()
  async list() {
    return this.listUc.execute();
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.getUc.execute(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateServiceCatalogEntryDto) {
    return this.updateUc.execute(id, dto);
  }

  @Post(':id/deactivate')
  async deactivate(@Param('id') id: string) {
    return this.deactivateUc.execute(id);
  }
}
