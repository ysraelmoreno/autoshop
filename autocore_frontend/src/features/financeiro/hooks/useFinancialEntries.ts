import { useCallback, useEffect, useState } from "react";
import { financeService } from "../services";
import type { FinancialEntrySummary } from "../types";

export interface EntryFilters {
  type?: string;
  status?: string;
  category?: string;
  departmentId?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
}

export function useFinancialEntries(filters?: EntryFilters) {
  const [entries, setEntries] = useState<FinancialEntrySummary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await financeService.listEntries(filters);
      setEntries(data);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [
    filters?.type,
    filters?.status,
    filters?.category,
    filters?.departmentId,
    filters?.dateFrom,
    filters?.dateTo,
    filters?.limit,
  ]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { entries, loading, refetch: fetch };
}
