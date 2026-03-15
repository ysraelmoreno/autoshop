import { useCallback, useEffect, useState } from "react";
import { accountService } from "../services/account.service";
import type { AccountDetail } from "../types/account.types";

export function useAccount(userId: string | undefined) {
  const [account, setAccount] = useState<AccountDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await accountService.getById(userId);
      setAccount(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar conta",
      );
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { account, isLoading, error, refetch: fetch };
}
