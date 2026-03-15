import { useCallback, useEffect, useState } from "react";
import {
  inviteService,
  type Invite,
} from "../services/invite.service";

export function useInvites(tenantId: string | undefined) {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!tenantId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await inviteService.list(tenantId);
      setInvites(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar convites",
      );
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { invites, isLoading, error, refetch: fetch };
}
