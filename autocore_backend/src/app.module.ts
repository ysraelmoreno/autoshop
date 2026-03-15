import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { ClientsModule } from './modules/clients/clients.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { AuditModule } from './modules/audit/audit.module';
import { ServiceCatalogModule } from './modules/service-catalog/service-catalog.module';
import { ProductCatalogModule } from './modules/product-catalog/product-catalog.module';
import { ServiceOrderModule } from './modules/service-order/service-order.module';
import { VehicleModule } from './modules/vehicle/vehicle.module';
import { CustomerVehicleModule } from './modules/customer-vehicle/customer-vehicle.module';
import { DepartmentModule } from './modules/department/department.module';
import { EmployeeModule } from './modules/employee/employee.module';
import { FinanceModule } from './modules/finance/finance.module';
import { BranchModule } from './modules/branch/branch.module';
import { TenantEntityModule } from './modules/tenant/tenant.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { BackofficeModule } from './modules/backoffice/backoffice.module';
import { TenantMiddleware } from './shared/infrastructure/tenant/tenant.middleware';
import { TenantModule } from './shared/infrastructure/tenant/tenant.module';
import { OutboxModule } from './shared/infrastructure/outbox/outbox.module';
import { PrismaModule } from './shared/infrastructure/prisma/prisma.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 100,
      },
    ]),
    TenantModule,
    OutboxModule,
    PrismaModule,
    AuthModule,
    BranchModule,
    TenantEntityModule,
    ClientsModule,
    ServiceCatalogModule,
    ProductCatalogModule,
    ServiceOrderModule,
    InventoryModule,
    VehicleModule,
    CustomerVehicleModule,
    DepartmentModule,
    EmployeeModule,
    FinanceModule,
    AuditModule,
    DashboardModule,
    BackofficeModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}
