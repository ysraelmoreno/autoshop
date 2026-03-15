import { useCallback, useEffect, useState } from "react";
import { productCatalogService } from "../services";
import type { ProductCatalogEntry } from "../types";

export function useProductCatalog() {
  const [data, setData] = useState<ProductCatalogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await productCatalogService.list();
      setData(result.filter((p) => p.isActive));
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
