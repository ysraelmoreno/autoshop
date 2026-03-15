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
import { CreateProductCatalogEntryDto } from '../../application/dto/create-product-catalog-entry.dto';
import { UpdateProductCatalogEntryDto } from '../../application/dto/update-product-catalog-entry.dto';
import {
  CREATE_PRODUCT_CATALOG_ENTRY_USE_CASE,
  DEACTIVATE_PRODUCT_CATALOG_ENTRY_USE_CASE,
  GET_PRODUCT_CATALOG_ENTRY_USE_CASE,
  LIST_PRODUCT_CATALOG_ENTRIES_USE_CASE,
  UPDATE_PRODUCT_CATALOG_ENTRY_USE_CASE,
} from '../../application/constants';
import type { ICreateProductCatalogEntryUseCase } from '../../application/ports/in/create-product-catalog-entry.usecase.port';
import type { IDeactivateProductCatalogEntryUseCase } from '../../application/ports/in/deactivate-product-catalog-entry.usecase.port';
import type { IGetProductCatalogEntryUseCase } from '../../application/ports/in/get-product-catalog-entry.usecase.port';
import type { IListProductCatalogEntriesUseCase } from '../../application/ports/in/list-product-catalog-entries.usecase.port';
import type { IUpdateProductCatalogEntryUseCase } from '../../application/ports/in/update-product-catalog-entry.usecase.port';

@RequireFeature('PARTS')
@UseGuards(AuthGuard('jwt'), FeatureGuard)
@Controller('products')
export class ProductCatalogController {
  constructor(
    @Inject(CREATE_PRODUCT_CATALOG_ENTRY_USE_CASE)
    private readonly createUc: ICreateProductCatalogEntryUseCase,
    @Inject(GET_PRODUCT_CATALOG_ENTRY_USE_CASE)
    private readonly getUc: IGetProductCatalogEntryUseCase,
    @Inject(LIST_PRODUCT_CATALOG_ENTRIES_USE_CASE)
    private readonly listUc: IListProductCatalogEntriesUseCase,
    @Inject(UPDATE_PRODUCT_CATALOG_ENTRY_USE_CASE)
    private readonly updateUc: IUpdateProductCatalogEntryUseCase,
    @Inject(DEACTIVATE_PRODUCT_CATALOG_ENTRY_USE_CASE)
    private readonly deactivateUc: IDeactivateProductCatalogEntryUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateProductCatalogEntryDto) {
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
  async update(@Param('id') id: string, @Body() dto: UpdateProductCatalogEntryDto) {
    return this.updateUc.execute(id, dto);
  }

  @Post(':id/deactivate')
  async deactivate(@Param('id') id: string) {
    return this.deactivateUc.execute(id);
  }
}
