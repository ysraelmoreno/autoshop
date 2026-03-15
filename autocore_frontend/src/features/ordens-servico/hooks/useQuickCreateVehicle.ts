import { useCallback, useState } from "react";
import { customerVehicleService } from "../services";
import type {
  CreateCustomerVehicleDto,
  CustomerVehicleSummary,
} from "../types";

export function useQuickCreateVehicle() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (
      dto: CreateCustomerVehicleDto,
    ): Promise<CustomerVehicleSummary | null> => {
      setIsSubmitting(true);
      setError(null);
      try {
        return await customerVehicleService.create(dto);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Erro ao cadastrar veículo";
        setError(msg);
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  return { submit, isSubmitting, error };
}
