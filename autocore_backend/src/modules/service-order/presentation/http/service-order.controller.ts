import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  FeatureGuard,
  RequireFeature,
} from '../../../../shared/feature-gating';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth.guard';
import { AuthorizationGuard } from '../../../auth/infrastructure/guards/authorization.guard';
import { RequirePermission } from '../../../auth/presentation/decorators/require-permission.decorator';
import { AddItemDto } from '../../application/dto/add-item.dto';
import { CreateServiceOrderDto } from '../../application/dto/create-service-order.dto';
import {
  ADD_ITEM_SERVICE_ORDER_USE_CASE,
  APPROVE_SERVICE_ORDER_USE_CASE,
  CANCEL_SERVICE_ORDER_USE_CASE,
  COMPLETE_SERVICE_ORDER_USE_CASE,
  CREATE_SERVICE_ORDER_USE_CASE,
  GET_SERVICE_ORDER_USE_CASE,
  LIST_SERVICE_ORDERS_USE_CASE,
  START_PROGRESS_SERVICE_ORDER_USE_CASE,
  ASSIGN_EMPLOYEE_USE_CASE,
} from '../../application/constants';
import type { IAddItemServiceOrderUseCase } from '../../application/ports/in/add-item-service-order.usecase.port';
import type { IApproveServiceOrderUseCase } from '../../application/ports/in/approve-service-order.usecase.port';
import type { ICancelServiceOrderUseCase } from '../../application/ports/in/cancel-service-order.usecase.port';
import type { ICompleteServiceOrderUseCase } from '../../application/ports/in/complete-service-order.usecase.port';
import type { ICreateServiceOrderUseCase } from '../../application/ports/in/create-service-order.usecase.port';
import type { IGetServiceOrderUseCase } from '../../application/ports/in/get-service-order.usecase.port';
import type { IListServiceOrdersUseCase } from '../../application/ports/in/list-service-orders.usecase.port';
import type { IStartProgressServiceOrderUseCase } from '../../application/ports/in/start-progress-service-order.usecase.port';
import type { IAssignEmployeeUseCase } from '../../application/use-cases/assign-employee.usecase';

interface AuthenticatedUser {
  userId: string;
  tenantId: string;
  email: string;
  branchId?: string | null;
}

@RequireFeature('SERVICE_ORDERS')
@UseGuards(FeatureGuard, JwtAuthGuard, AuthorizationGuard)
@Controller('service-orders')
export class ServiceOrderController {
  constructor(
    @Inject(CREATE_SERVICE_ORDER_USE_CASE)
    private readonly createServiceOrder: ICreateServiceOrderUseCase,
    @Inject(ADD_ITEM_SERVICE_ORDER_USE_CASE)
    private readonly addItem: IAddItemServiceOrderUseCase,
    @Inject(APPROVE_SERVICE_ORDER_USE_CASE)
    private readonly approve: IApproveServiceOrderUseCase,
    @Inject(CANCEL_SERVICE_ORDER_USE_CASE)
    private readonly cancel: ICancelServiceOrderUseCase,
    @Inject(START_PROGRESS_SERVICE_ORDER_USE_CASE)
    private readonly startProgress: IStartProgressServiceOrderUseCase,
    @Inject(COMPLETE_SERVICE_ORDER_USE_CASE)
    private readonly complete: ICompleteServiceOrderUseCase,
    @Inject(GET_SERVICE_ORDER_USE_CASE)
    private readonly getServiceOrder: IGetServiceOrderUseCase,
    @Inject(LIST_SERVICE_ORDERS_USE_CASE)
    private readonly listServiceOrders: IListServiceOrdersUseCase,
    @Inject(ASSIGN_EMPLOYEE_USE_CASE)
    private readonly assignEmployee: IAssignEmployeeUseCase,
  ) {}

  @Post()
  @RequirePermission('service-order:create')
  async create(@Body() dto: CreateServiceOrderDto) {
    return this.createServiceOrder.execute(dto);
  }

  @Post(':id/items')
  @RequirePermission('service-order:create')
  async addItemToOrder(@Param('id') id: string, @Body() dto: AddItemDto) {
    return this.addItem.execute(id, dto);
  }

  @Post(':id/approve')
  @RequirePermission('service-order:approve')
  async approveOrder(
    @Param('id') id: string,
    @Req() req: Request & { user: AuthenticatedUser },
    @Body() body: { approvalChannel?: string },
  ) {
    return this.approve.execute(id, {
      approvedBy: req.user.userId,
      approverBranchId: req.user.branchId ?? null,
      approvalChannel: body.approvalChannel,
    });
  }

  @Post(':id/start')
  @RequirePermission('service-order:manage')
  async startProgressOrder(@Param('id') id: string) {
    return this.startProgress.execute(id);
  }

  @Post(':id/complete')
  @RequirePermission('service-order:manage')
  async completeOrder(@Param('id') id: string) {
    return this.complete.execute(id);
  }

  @Post(':id/cancel')
  @RequirePermission('service-order:cancel')
  async cancelOrder(@Param('id') id: string) {
    return this.cancel.execute(id);
  }

  @Patch(':id/assign')
  @RequirePermission('service-order:manage')
  async assignEmployeeToOrder(
    @Param('id') id: string,
    @Body() body: { employeeId: string },
  ) {
    return this.assignEmployee.execute(id, body.employeeId);
  }

  @Get()
  @RequirePermission('service-order:read')
  async list(
    @Query('limit') limit?: string,
    @Query('clientId') clientId?: string,
  ) {
    const parsed = limit ? Number(limit) : undefined;
    const options: { limit?: number; clientId?: string } = {};
    if (parsed && Number.isFinite(parsed) && parsed > 0) {
      options.limit = Math.min(parsed, 100);
    }
    if (clientId) {
      options.clientId = clientId;
    }
    return this.listServiceOrders.execute(
      Object.keys(options).length > 0 ? options : undefined,
    );
  }

  @Get(':id')
  @RequirePermission('service-order:read')
  async getById(@Param('id') id: string) {
    return this.getServiceOrder.execute(id);
  }
}
