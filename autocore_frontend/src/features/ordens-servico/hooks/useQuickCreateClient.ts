import { useCallback, useState } from "react";
import { clientService } from "../services";
import type { ClientSummary, CreateClientDto } from "../types";

export function useQuickCreateClient() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (dto: CreateClientDto): Promise<ClientSummary | null> => {
      setIsSubmitting(true);
      setError(null);
      try {
        return await clientService.create(dto);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Erro ao cadastrar cliente";
        setError(msg);
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  return { submit, isSubmitting, error };
}
