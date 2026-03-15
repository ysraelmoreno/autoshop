import { useCallback, useEffect, useState } from "react";
import { employeeService } from "../services";
import type { EmployeeSummary } from "../types";

export function useEmployees(params?: {
  isActive?: boolean;
  position?: string;
}) {
  const [data, setData] = useState<EmployeeSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const employees = await employeeService.list(params);
      setData(employees);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar funcionários",
      );
    } finally {
      setIsLoading(false);
    }
  }, [params?.isActive, params?.position]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}
