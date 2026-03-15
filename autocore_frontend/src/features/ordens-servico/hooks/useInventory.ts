import { useCallback, useEffect, useState } from "react";
import { inventoryService } from "../services";
import type { InventoryItemSummary } from "../types";

export function useInventory() {
  const [data, setData] = useState<InventoryItemSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await inventoryService.list();
      setData(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar estoque",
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
