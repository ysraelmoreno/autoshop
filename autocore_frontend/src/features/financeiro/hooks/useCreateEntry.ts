import { useState } from "react";
import { financeService } from "../services";
import type { CreateFinancialEntryDto, FinancialEntrySummary } from "../types";

export function useCreateEntry() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create(
    dto: CreateFinancialEntryDto,
  ): Promise<FinancialEntrySummary | null> {
    setLoading(true);
    setError(null);
    try {
      return await financeService.createEntry(dto);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar lançamento");
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { create, loading, error };
}
