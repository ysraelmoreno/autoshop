import { useCallback, useState } from "react";
import { useAuth } from "../state/auth.context";
import type { LoginDto } from "../types/auth.types";

export function useLogin() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = useCallback(
    async (dto: LoginDto) => {
      setIsLoading(true);
      setError(null);
      try {
        await login(dto);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Erro ao fazer login";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [login],
  );

  return { handleLogin, isLoading, error };
}
