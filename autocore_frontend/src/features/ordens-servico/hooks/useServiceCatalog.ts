import { useCallback, useEffect, useState } from "react";
import { serviceCatalogService } from "../services";
import type { ServiceCatalogEntry } from "../types";

export function useServiceCatalog() {
  const [data, setData] = useState<ServiceCatalogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await serviceCatalogService.list();
      setData(result.filter((s) => s.isActive));
    } catch {
      setData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, refetch: fetch };
}
