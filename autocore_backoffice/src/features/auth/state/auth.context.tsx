import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authService } from "../services/auth.service";
import type { BackofficeUser, LoginDto } from "../types/auth.types";

interface AuthContextValue {
  user: BackofficeUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (dto: LoginDto) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function parseJwtPayload(token: string): BackofficeUser | null {
  try {
    const base64 = token.split(".")[1];
    const payload = JSON.parse(atob(base64));
    return { id: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

function persistTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem("backoffice_token", accessToken);
  localStorage.setItem("backoffice_refresh", refreshToken);
}

function clearTokens() {
  localStorage.removeItem("backoffice_token");
  localStorage.removeItem("backoffice_refresh");
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<BackofficeUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("backoffice_token");
    if (token) {
      const parsed = parseJwtPayload(token);
      if (parsed) {
        setUser(parsed);
      } else {
        clearTokens();
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (dto: LoginDto) => {
    const result = await authService.login(dto);
    persistTokens(result.accessToken, result.refreshToken);
    setUser(parseJwtPayload(result.accessToken));
  }, []);

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
  }, []);

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener("auth:logout", handler);
    return () => window.removeEventListener("auth:logout", handler);
  }, [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }
  return ctx;
}
