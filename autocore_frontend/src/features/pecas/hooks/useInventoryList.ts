import { useCallback, useEffect, useState } from "react";
import { inventoryService } from "../services";
import type { InventoryItem } from "../types";

export function useInventoryList() {
  const [data, setData] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await inventoryService.list();
      setData(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar peças");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}
