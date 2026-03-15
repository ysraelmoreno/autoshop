import type { ServiceOrderResponseDto } from '../../dto/service-order-response.dto';

export interface ApproveServiceOrderParams {
  /** userId extracted from JWT — never trust the body for this */
  approvedBy: string;
  /** approver's branchId from JWT; null means unrestricted (ADMIN) */
  approverBranchId: string | null;
  approvalChannel?: string;
}

export interface IApproveServiceOrderUseCase {
  execute(
    serviceOrderId: string,
    params: ApproveServiceOrderParams,
  ): Promise<ServiceOrderResponseDto | null>;
}
