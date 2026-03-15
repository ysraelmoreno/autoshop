import { useCallback, useEffect, useState } from "react";
import { serviceOrderService } from "../services";
import type { ServiceOrderResponse } from "../types";

export function useServiceOrders() {
  const [data, setData] = useState<ServiceOrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const orders = await serviceOrderService.list();
      setData(orders);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar ordens",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}
