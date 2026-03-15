import { useCallback, useEffect, useState } from "react";
import { customerVehicleService } from "../services";
import type { CustomerVehicleSummary } from "../types";

export function useCustomerVehicles(clientId: string | null) {
  const [vehicles, setVehicles] = useState<CustomerVehicleSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!clientId) {
      setVehicles([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await customerVehicleService.listByClient(clientId);
      setVehicles(data);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Erro ao buscar veículos";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const refresh = useCallback(() => {
    fetch();
  }, [fetch]);

  return { vehicles, loading, error, refresh };
}
