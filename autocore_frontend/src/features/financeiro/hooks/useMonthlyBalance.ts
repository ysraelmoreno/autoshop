import { useCallback, useEffect, useState } from "react";
import { financeService } from "../services";
import type { MonthlyBalance } from "../types";

export function useMonthlyBalance() {
  const [data, setData] = useState<MonthlyBalance | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await financeService.getBalance();
      setData(result);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, refetch: fetch };
}
