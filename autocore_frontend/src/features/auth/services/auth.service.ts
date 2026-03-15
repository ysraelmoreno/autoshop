import { api } from "../../../lib/api";
import type {
  LoginDto,
  LoginResponse,
  MeResponse,
  RegisterDto,
  TokenResponse,
  MembershipInfo,
  TenantSummary,
} from "../types/auth.types";

export const authService = {
  login: (dto: LoginDto) => api.post<LoginResponse>("/auth/login", dto),

  register: (dto: RegisterDto) =>
    api.post<{ userId: string }>("/auth/register", dto),

  refresh: (refreshToken: string) =>
    api.post<TokenResponse>("/auth/refresh", { refreshToken }),

  selectTenant: (tenantId: string) =>
    api.post<TokenResponse>("/auth/select-tenant", { tenantId }),

  listTenants: () => api.get<MembershipInfo[]>("/auth/tenants"),

  listMyTenants: () => api.get<TenantSummary[]>("/tenants/mine"),

  getTenantDetails: (id: string) =>
    api.get<TenantSummary & { enabledFeatures: string[] }>(`/tenants/${id}`),

  me: () => api.get<MeResponse>("/auth/me"),
};
