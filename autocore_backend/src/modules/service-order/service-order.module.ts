import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import {
  ADD_ITEM_SERVICE_ORDER_USE_CASE,
  APPROVAL_LIMIT_RESOLVER,
  APPROVE_SERVICE_ORDER_USE_CASE,
  ASSIGN_EMPLOYEE_USE_CASE,
  CANCEL_SERVICE_ORDER_USE_CASE,
  COMPLETE_SERVICE_ORDER_USE_CASE,
  CREATE_SERVICE_ORDER_USE_CASE,
  GET_SERVICE_ORDER_USE_CASE,
  LIST_SERVICE_ORDERS_USE_CASE,
  SERVICE_ORDER_REPOSITORY,
  START_PROGRESS_SERVICE_ORDER_USE_CASE,
} from './application/constants';
import { AddItemServiceOrderUseCase } from './application/use-cases/add-item-service-order.usecase';
import { ApproveServiceOrderUseCase } from './application/use-cases/approve-service-order.usecase';
import { CancelServiceOrderUseCase } from './application/use-cases/cancel-service-order.usecase';
import { CompleteServiceOrderUseCase } from './application/use-cases/complete-service-order.usecase';
import { CreateServiceOrderUseCase } from './application/use-cases/create-service-order.usecase';
import { GetServiceOrderUseCase } from './application/use-cases/get-service-order.usecase';
import { ListServiceOrdersUseCase } from './application/use-cases/list-service-orders.usecase';
import { StartProgressServiceOrderUseCase } from './application/use-cases/start-progress-service-order.usecase';
import { AssignEmployeeUseCase } from './application/use-cases/assign-employee.usecase';
import { PrismaServiceOrderRepository } from './infrastructure/persistence/prisma-service-order.repository';
import { PrismaApprovalLimitResolver } from './infrastructure/policies/prisma-approval-limit-resolver';
import { ServiceOrderController } from './presentation/http/service-order.controller';

@Module({
  imports: [AuthModule],
  controllers: [ServiceOrderController],
  providers: [
    {
      provide: SERVICE_ORDER_REPOSITORY,
      useClass: PrismaServiceOrderRepository,
    },
    {
      provide: APPROVAL_LIMIT_RESOLVER,
      useClass: PrismaApprovalLimitResolver,
    },
    {
      provide: CREATE_SERVICE_ORDER_USE_CASE,
      useClass: CreateServiceOrderUseCase,
    },
    {
      provide: ADD_ITEM_SERVICE_ORDER_USE_CASE,
      useClass: AddItemServiceOrderUseCase,
    },
    {
      provide: APPROVE_SERVICE_ORDER_USE_CASE,
      useClass: ApproveServiceOrderUseCase,
    },
    {
      provide: CANCEL_SERVICE_ORDER_USE_CASE,
      useClass: CancelServiceOrderUseCase,
    },
    {
      provide: START_PROGRESS_SERVICE_ORDER_USE_CASE,
      useClass: StartProgressServiceOrderUseCase,
    },
    {
      provide: COMPLETE_SERVICE_ORDER_USE_CASE,
      useClass: CompleteServiceOrderUseCase,
    },
    { provide: GET_SERVICE_ORDER_USE_CASE, useClass: GetServiceOrderUseCase },
    {
      provide: LIST_SERVICE_ORDERS_USE_CASE,
      useClass: ListServiceOrdersUseCase,
    },
    {
      provide: ASSIGN_EMPLOYEE_USE_CASE,
      useClass: AssignEmployeeUseCase,
    },
  ],
  exports: [SERVICE_ORDER_REPOSITORY],
})
export class ServiceOrderModule {}
