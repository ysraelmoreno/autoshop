import { useCallback, useEffect, useState } from "react";
import { clientService } from "../services";
import type { ClientSummary } from "../types";

export function useClients() {
  const [data, setData] = useState<ClientSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const clients = await clientService.list();
      setData(clients);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar clientes",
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
