import { useCallback, useEffect, useState } from "react";
import { clientsService } from "../services";
import type { CustomerVehicleSummary } from "../types";

export function useClientVehicles(clientId: string | undefined) {
  const [data, setData] = useState<CustomerVehicleSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!clientId) return;
    setIsLoading(true);
    setError(null);
    try {
      const vehicles = await clientsService.listVehicles(clientId);
      setData(vehicles);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar veículos",
      );
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}
