import type { ServiceOrderStatusValue } from '../../domain/value-objects/service-order-status.vo';
import type { ItemType } from '../../domain/entities/service-order-item.entity';
import type { InspectionData } from '../../domain/value-objects/inspection.vo';
import type { AttachmentData } from '../../domain/value-objects/attachment.vo';

export interface ServiceOrderItemResponseDto {
  id: string;
  description: string;
  type: ItemType;
  quantity: number;
  unitPrice: number;
  amount: number;
  inventoryItemId?: string | null;
  serviceId?: string | null;
  productId?: string | null;
}

export interface ServiceOrderApprovalResponseDto {
  status: 'PENDING' | 'APPROVED';
  approvedBy: string | null;
  approvalChannel: string | null;
  approvedAt: string | null;
}

export interface ServiceOrderFinancialResponseDto {
  subtotal: number;
  discount: number;
  total: number;
}

export interface ServiceOrderResponseDto {
  id: string;
  code: string;
  clientId: string;
  vehicleId: string;
  assignedEmployeeId: string | null;
  createdByEmployeeId: string | null;
  branchId: string | null;
  status: ServiceOrderStatusValue;
  complaint: string | null;
  initialDiagnosis: string | null;
  odometer: number | null;
  fuelLevel: string | null;
  requestedAt: string | null;
  expectedDeliveryAt: string | null;
  notes: string | null;
  inspection: InspectionData | null;
  attachments: AttachmentData[] | null;
  items: ServiceOrderItemResponseDto[];
  financial: ServiceOrderFinancialResponseDto;
  approval: ServiceOrderApprovalResponseDto;
  createdAt: string;
  version: number;
}
