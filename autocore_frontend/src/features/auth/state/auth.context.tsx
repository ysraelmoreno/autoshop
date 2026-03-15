import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authService } from "../services/auth.service";
import type {
  AuthUser,
  LoginDto,
  MembershipInfo,
  TenantSummary,
} from "../types/auth.types";

const CORE_FEATURES = ["DASHBOARD", "SETTINGS"];

interface AuthContextValue {
  user: AuthUser | null;
  memberships: MembershipInfo[];
  tenants: TenantSummary[];
  enabledFeatures: string[];
  permissions: string[];
  onboardingCompleted: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (dto: LoginDto) => Promise<void>;
  selectTenant: (tenantId: string) => Promise<void>;
  logout: () => void;
  hasFeature: (key: string) => boolean;
  hasPermission: (permission: string) => boolean;
  setOnboardingCompleted: (value: boolean) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function parseJwtPayload(token: string): AuthUser | null {
  try {
    const base64 = token.split(".")[1];
    const payload = JSON.parse(atob(base64));
    return {
      id: payload.sub,
      email: payload.email,
      tenantId: payload.tenantId,
      branchId: payload.branchId,
    };
  } catch {
    return null;
  }
}

function persistTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem("access_token", accessToken);
  localStorage.setItem("refresh_token", refreshToken);

  const user = parseJwtPayload(accessToken);
  if (user?.tenantId) {
    localStorage.setItem("tenantId", user.tenantId);
  }
}

function clearTokens() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("tenantId");
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [memberships, setMemberships] = useState<MembershipInfo[]>([]);
  const [tenants, setTenants] = useState<TenantSummary[]>([]);
  const [enabledFeatures, setEnabledFeatures] = useState<string[]>([]);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [onboardingCompleted, setOnboardingCompleted] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTenantFeatures = useCallback(async (tenantId: string) => {
    try {
      const details = await authService.getTenantDetails(tenantId);
      setEnabledFeatures(details.enabledFeatures ?? []);
    } catch {
      setEnabledFeatures([]);
    }
  }, []);

  const fetchPermissions = useCallback(async () => {
    try {
      const me = await authService.me();

      setPermissions(me.permissions);
      setOnboardingCompleted(me.onboardingCompleted);

      setUser((prev) =>
        prev
          ? { ...prev, roleName: me.roleName, permissions: me.permissions }
          : prev,
      );
    } catch {
      setPermissions([]);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setIsLoading(false);
      return;
    }

    const parsed = parseJwtPayload(token);
    setUser(parsed);

    const tasks: Promise<void>[] = [];

    tasks.push(
      Promise.all([authService.listTenants(), authService.listMyTenants()])
        .then(([membershipData, tenantData]) => {
          setMemberships(membershipData);
          setTenants(tenantData);
        })
        .catch(() => {
          clearTokens();
          setUser(null);
        }),
    );

    if (parsed?.tenantId) {
      tasks.push(fetchTenantFeatures(parsed.tenantId));
      tasks.push(fetchPermissions());
      localStorage.setItem("tenantId", parsed.tenantId);
    }

    Promise.allSettled(tasks).finally(() => setIsLoading(false));
  }, [fetchTenantFeatures, fetchPermissions]);

  const login = useCallback(
    async (dto: LoginDto) => {
      const result = await authService.login(dto);

      persistTokens(result.accessToken, result.refreshToken);

      const parsed = parseJwtPayload(result.accessToken);

      setUser(parsed);

      setMemberships(result.memberships);

      const tasks: Promise<void>[] = [];

      if (parsed?.tenantId) {
        tasks.push(fetchTenantFeatures(parsed.tenantId));
        tasks.push(fetchPermissions());
      }

      tasks.push(
        authService
          .listMyTenants()
          .then(setTenants)
          .catch(() => setTenants([])),
      );

      await Promise.allSettled(tasks);
    },
    [fetchTenantFeatures, fetchPermissions],
  );

  const selectTenant = useCallback(
    async (tenantId: string) => {
      const result = await authService.selectTenant(tenantId);
      persistTokens(result.accessToken, result.refreshToken);
      setUser(parseJwtPayload(result.accessToken));
      await Promise.all([fetchTenantFeatures(tenantId), fetchPermissions()]);
    },
    [fetchTenantFeatures, fetchPermissions],
  );

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
    setMemberships([]);
    setTenants([]);
    setEnabledFeatures([]);
    setPermissions([]);
  }, []);

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener("auth:logout", handler);
    return () => window.removeEventListener("auth:logout", handler);
  }, [logout]);

  const hasFeature = useCallback(
    (key: string) => {
      return CORE_FEATURES.includes(key) || enabledFeatures.includes(key);
    },
    [enabledFeatures],
  );

  const hasPermission = useCallback(
    (permission: string) => permissions.includes(permission),
    [permissions],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      memberships,
      tenants,
      enabledFeatures,
      permissions,
      onboardingCompleted,
      isAuthenticated: user !== null,
      isLoading,
      login,
      selectTenant,
      logout,
      hasFeature,
      hasPermission,
      setOnboardingCompleted,
    }),
    [
      user,
      memberships,
      tenants,
      enabledFeatures,
      permissions,
      onboardingCompleted,
      isLoading,
      login,
      selectTenant,
      logout,
      hasFeature,
      hasPermission,
    ],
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
