import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import {
  CREATE_TENANT_USE_CASE,
  GET_TENANT_USE_CASE,
  LIST_USER_TENANTS_USE_CASE,
  TENANT_REPOSITORY,
  UPDATE_TENANT_USE_CASE,
} from './application/constants';
import { CreateTenantUseCase } from './application/use-cases/create-tenant.usecase';
import { GetTenantUseCase } from './application/use-cases/get-tenant.usecase';
import { UpdateTenantUseCase } from './application/use-cases/update-tenant.usecase';
import { ListUserTenantsUseCase } from './application/use-cases/list-user-tenants.usecase';
import { PrismaTenantRepository } from './infrastructure/persistence/prisma-tenant.repository';
import { FeatureGuard } from '../../shared/feature-gating';
import { SuperAdminGuard } from '../backoffice/infrastructure/guards/super-admin.guard';
import { PrismaSuperAdminRepository } from '../backoffice/infrastructure/persistence/prisma-super-admin.repository';
import { SUPER_ADMIN_REPOSITORY } from '../backoffice/application/constants';
import { TenantController } from './presentation/http/tenant.controller';

const JWT_SECRET = process.env.JWT_SECRET;

@Global()
@Module({
  imports: [
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [TenantController],
  providers: [
    { provide: TENANT_REPOSITORY, useClass: PrismaTenantRepository },
    { provide: CREATE_TENANT_USE_CASE, useClass: CreateTenantUseCase },
    { provide: GET_TENANT_USE_CASE, useClass: GetTenantUseCase },
    { provide: UPDATE_TENANT_USE_CASE, useClass: UpdateTenantUseCase },
    {
      provide: LIST_USER_TENANTS_USE_CASE,
      useClass: ListUserTenantsUseCase,
    },
    { provide: SUPER_ADMIN_REPOSITORY, useClass: PrismaSuperAdminRepository },
    SuperAdminGuard,
    FeatureGuard,
  ],
  exports: [TENANT_REPOSITORY, CREATE_TENANT_USE_CASE, FeatureGuard],
})
export class TenantEntityModule {}
