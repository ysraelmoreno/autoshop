import { useCallback, useState } from "react";
import { tenantService } from "../services/tenant.service";
import type { CreateTenantDto, Tenant } from "../types/tenant.types";

export function useCreateTenant() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(async (dto: CreateTenantDto): Promise<Tenant> => {
    setIsSubmitting(true);
    setError(null);
    try {
      return await tenantService.create(dto);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro ao criar tenant";
      setError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return { create, isSubmitting, error };
}
