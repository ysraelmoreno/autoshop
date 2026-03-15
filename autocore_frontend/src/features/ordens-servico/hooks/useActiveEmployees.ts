import { useCallback, useEffect, useState } from "react";
import { api } from "../../../lib/api";

interface EmployeeOption {
  id: string;
  displayName: string;
  position: string;
}

export function useActiveEmployees() {
  const [data, setData] = useState<EmployeeOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const employees = await api.get<EmployeeOption[]>(
        "/employees?isActive=true",
      );
      setData(employees);
    } catch {
      setData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading };
}
