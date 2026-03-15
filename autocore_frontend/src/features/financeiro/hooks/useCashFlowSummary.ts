import { useCallback, useEffect, useState } from "react";
import { financeService } from "../services";
import type { CashFlowSummary } from "../types";

export function useCashFlowSummary(from?: string, to?: string) {
  const [data, setData] = useState<CashFlowSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await financeService.getCashFlow(from, to);
      setData(result);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, refetch: fetch };
}
