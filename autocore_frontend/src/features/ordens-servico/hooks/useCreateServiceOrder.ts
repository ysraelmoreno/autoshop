import { useCallback, useState } from "react";
import { serviceOrderService } from "../services";
import type {
  CreateServiceOrderDto,
  DraftItem,
  InspectionData,
  ServiceOrderResponse,
} from "../types";

export interface CreateOrderParams {
  clientId: string;
  vehicleId: string;
  assignedEmployeeId?: string | null;
  createdByEmployeeId?: string | null;
  branchId?: string | null;
  complaint?: string;
  initialDiagnosis?: string | null;
  odometer?: number;
  fuelLevel?: string;
  requestedAt?: string;
  expectedDeliveryAt?: string | null;
  notes?: string;
  discount?: number;
  items: DraftItem[];
  inspection?: InspectionData;
}

export function useCreateServiceOrder() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (params: CreateOrderParams): Promise<ServiceOrderResponse | null> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const dto: CreateServiceOrderDto = {
          clientId: params.clientId,
          vehicleId: params.vehicleId,
          assignedEmployeeId: params.assignedEmployeeId,
          createdByEmployeeId: params.createdByEmployeeId,
          branchId: params.branchId,
          complaint: params.complaint,
          initialDiagnosis: params.initialDiagnosis,
          odometer: params.odometer,
          fuelLevel: params.fuelLevel,
          requestedAt: params.requestedAt,
          expectedDeliveryAt: params.expectedDeliveryAt,
          notes: params.notes,
          discount: params.discount,
          inspection: params.inspection,
          items: params.items.map((item) => ({
            type: item.type,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            inventoryItemId: item.inventoryItemId,
            serviceId: item.serviceId,
            productId: item.productId,
          })),
        };

        const order = await serviceOrderService.create(dto);
        return order;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Erro ao criar ordem de serviço";
        setError(message);
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  return { submit, isSubmitting, error };
}
