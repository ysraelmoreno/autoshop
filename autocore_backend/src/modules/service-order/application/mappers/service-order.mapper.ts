import type { ServiceOrderAggregate } from '../../domain/aggregates/service-order.aggregate';
import type {
  ServiceOrderItemResponseDto,
  ServiceOrderResponseDto,
} from '../dto/service-order-response.dto';

export function toServiceOrderResponse(
  order: ServiceOrderAggregate,
): ServiceOrderResponseDto {
  const isApproved = order.status !== 'DRAFT' && order.status !== 'CANCELLED';

  return {
    id: order.id,
    code: order.code,
    clientId: order.clientId,
    vehicleId: order.vehicleId,
    assignedEmployeeId: order.assignedEmployeeId,
    createdByEmployeeId: order.createdByEmployeeId,
    branchId: order.branchId,
    status: order.status,
    complaint: order.complaint,
    initialDiagnosis: order.initialDiagnosis,
    odometer: order.odometer,
    fuelLevel: order.fuelLevel,
    requestedAt: order.requestedAt?.toISOString() ?? null,
    expectedDeliveryAt: order.expectedDeliveryAt?.toISOString() ?? null,
    notes: order.notes,
    inspection: order.inspection,
    attachments: order.attachments,
    items: order.getItems().map(toItemResponse),
    financial: {
      subtotal: order.getSubtotal(),
      discount: order.discount,
      total: order.getTotal(),
    },
    approval: {
      status: isApproved ? 'APPROVED' : 'PENDING',
      approvedBy: order.approvedBy,
      approvalChannel: order.approvalChannel,
      approvedAt: order.approvedAt?.toISOString() ?? null,
    },
    createdAt: order.createdAt.toISOString(),
    version: order.version,
  };
}

function toItemResponse(item: {
  id: string;
  description: string;
  type: 'PART' | 'SERVICE';
  quantity: number;
  unitPrice: number;
  inventoryItemId: string | null;
  serviceId: string | null;
  productId: string | null;
  getAmount(): number;
}): ServiceOrderItemResponseDto {
  return {
    id: item.id,
    description: item.description,
    type: item.type,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    amount: item.getAmount(),
    inventoryItemId: item.inventoryItemId,
    serviceId: item.serviceId,
    productId: item.productId,
  };
}
