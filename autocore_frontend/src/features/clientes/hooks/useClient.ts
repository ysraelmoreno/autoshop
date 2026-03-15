import { useCallback, useEffect, useState } from "react";
import { clientsService } from "../services";
import type { Client } from "../types";

export function useClient(clientId: string | undefined) {
  const [data, setData] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!clientId) return;
    setIsLoading(true);
    setError(null);
    try {
      const client = await clientsService.getById(clientId);
      setData(client);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar cliente",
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
