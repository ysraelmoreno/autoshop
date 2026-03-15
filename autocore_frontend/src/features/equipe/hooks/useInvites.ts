import { useCallback, useEffect, useState } from "react";
import { teamService } from "../services/team.service";
import type { Invite } from "../types/team.types";

export function useInvites() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await teamService.listInvites();
      setInvites(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar convites",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { invites, isLoading, error, refetch };
}
