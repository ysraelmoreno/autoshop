import { useCallback, useEffect, useState } from "react";
import { departmentService } from "../services";
import type { DepartmentSummary } from "../types";

export function useDepartments(
  filters?: { isActive?: boolean; type?: string },
) {
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await departmentService.list(filters);
      setDepartments(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar departamentos",
      );
    } finally {
      setLoading(false);
    }
  }, [filters?.isActive, filters?.type]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { departments, loading, error, refetch: fetch };
}
