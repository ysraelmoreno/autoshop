import { useCallback, useEffect, useState } from "react";
import { tenantService } from "../services/tenant.service";
import type { Tenant } from "../types/tenant.types";

export function useTenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await tenantService.list();
      setTenants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar tenants");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { tenants, isLoading, error, refetch: fetch };
}
