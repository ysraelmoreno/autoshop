import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { TENANT_CONTEXT } from '../../../../shared/domain/tenant-context.interface';
import type { ITenantContext } from '../../../../shared/domain/tenant-context.interface';
import type { IServiceOrderRepository } from '../../domain/repositories/service-order.repository.interface';
import type {
  ApproveServiceOrderParams,
  IApproveServiceOrderUseCase,
} from '../ports/in/approve-service-order.usecase.port';
import type { IApprovalLimitResolver } from '../ports/out/approval-limit-resolver.port';
import { toServiceOrderResponse } from '../mappers/service-order.mapper';
import { APPROVAL_LIMIT_RESOLVER, SERVICE_ORDER_REPOSITORY } from '../constants';

@Injectable()
export class ApproveServiceOrderUseCase implements IApproveServiceOrderUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(SERVICE_ORDER_REPOSITORY)
    private readonly repository: IServiceOrderRepository,
    @Inject(APPROVAL_LIMIT_RESOLVER)
    private readonly approvalLimitResolver: IApprovalLimitResolver,
  ) {}

  async execute(serviceOrderId: string, params: ApproveServiceOrderParams) {
    const tenantId = this.tenantContext.getTenantId();
    const order = await this.repository.findById(tenantId, serviceOrderId);
    if (!order) return null;

    // Layer 2: Branch-scope — approver must belong to same branch as the OS
    if (
      params.approverBranchId != null &&
      order.branchId != null &&
      params.approverBranchId !== order.branchId
    ) {
      throw new ForbiddenException(
        'Cannot approve service orders from a different branch',
      );
    }

    // Layer 3: Value-based — OS total must not exceed approver's limit
    const maxAmount = await this.approvalLimitResolver.getMaxApprovalAmount(
      tenantId,
      params.approvedBy,
    );
    const orderTotal = order.getTotal();
    if (maxAmount !== null && orderTotal > maxAmount) {
      throw new ForbiddenException(
        `Service order total (R$${orderTotal.toFixed(2)}) exceeds your approval limit (R$${maxAmount.toFixed(2)}). Request ADMIN approval.`,
      );
    }

    const approved = order.approve(params.approvedBy, params.approvalChannel);
    await this.repository.save(tenantId, approved);
    return toServiceOrderResponse(approved);
  }
}
