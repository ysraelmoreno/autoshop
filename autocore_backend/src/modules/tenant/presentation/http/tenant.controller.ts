import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { SuperAdminGuard } from '../../../backoffice/infrastructure/guards/super-admin.guard';
import {
  CREATE_TENANT_USE_CASE,
  GET_TENANT_USE_CASE,
  UPDATE_TENANT_USE_CASE,
  LIST_USER_TENANTS_USE_CASE,
} from '../../application/constants';
import type { ICreateTenantUseCase } from '../../application/ports/in/create-tenant.usecase.port';
import type { IGetTenantUseCase } from '../../application/ports/in/get-tenant.usecase.port';
import type { IUpdateTenantUseCase } from '../../application/ports/in/update-tenant.usecase.port';
import type { IListUserTenantsUseCase } from '../../application/ports/in/list-user-tenants.usecase.port';
import { CreateTenantDto } from '../../application/dto/create-tenant.dto';
import { UpdateTenantDto } from '../../application/dto/update-tenant.dto';

interface JwtUser {
  userId: string;
  tenantId: string;
  email: string;
}

@Controller('tenants')
export class TenantController {
  constructor(
    @Inject(CREATE_TENANT_USE_CASE)
    private readonly createTenant: ICreateTenantUseCase,
    @Inject(GET_TENANT_USE_CASE)
    private readonly getTenant: IGetTenantUseCase,
    @Inject(UPDATE_TENANT_USE_CASE)
    private readonly updateTenant: IUpdateTenantUseCase,
    @Inject(LIST_USER_TENANTS_USE_CASE)
    private readonly listUserTenants: IListUserTenantsUseCase,
  ) {}

  @UseGuards(SuperAdminGuard)
  @Post()
  async create(@Body() dto: CreateTenantDto) {
    return this.createTenant.execute(dto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('mine')
  async listMine(@Req() req: Request & { user: JwtUser }) {
    return this.listUserTenants.execute(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  async getById(
    @Param('id') id: string,
    @Req() req: Request & { user: JwtUser },
  ) {
    if (req.user.tenantId !== id) {
      throw new ForbiddenException('Access denied to this tenant');
    }
    return this.getTenant.execute(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTenantDto,
    @Req() req: Request & { user: JwtUser },
  ) {
    if (req.user.tenantId !== id) {
      throw new ForbiddenException('Access denied to this tenant');
    }
    return this.updateTenant.execute(id, dto);
  }
}
