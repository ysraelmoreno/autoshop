import { useCallback, useEffect, useState } from "react";
import { clientsService } from "../services";
import type { Client } from "../types";

export function useClientsList() {
  const [data, setData] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const clients = await clientsService.list();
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
