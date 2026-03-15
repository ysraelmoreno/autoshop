import { useCallback, useEffect, useState } from "react";
import { clientsService } from "../services";
import type { ClientServiceOrder } from "../types";

export function useClientOrders(clientId: string | undefined, limit = 10) {
  const [data, setData] = useState<ClientServiceOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!clientId) return;
    setIsLoading(true);
    setError(null);
    try {
      const orders = await clientsService.listOrders(clientId, limit);
      setData(orders);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar ordens",
      );
    } finally {
      setIsLoading(false);
    }
  }, [clientId, limit]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}
