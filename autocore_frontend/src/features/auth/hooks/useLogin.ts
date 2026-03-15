import { useState } from "react";
import { useAuth } from "../state/auth.context";
import type { LoginDto } from "../types/auth.types";

export function useLogin() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(dto: LoginDto) {
    setError(null);
    setIsLoading(true);
    try {
      await login(dto);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro ao realizar login";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }

  return { handleLogin, isLoading, error };
}
