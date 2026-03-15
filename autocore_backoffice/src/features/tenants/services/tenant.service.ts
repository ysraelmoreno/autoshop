import { api } from "../../../lib/api";
import type {
  Tenant,
  CreateTenantDto,
  UpdateTenantDto,
} from "../types/tenant.types";

export const tenantService = {
  list: () => api.get<Tenant[]>("/backoffice/tenants"),

  getById: (id: string) => api.get<Tenant>(`/backoffice/tenants/${id}`),

  create: (dto: CreateTenantDto) =>
    api.post<Tenant>("/backoffice/tenants", dto),

  update: (id: string, dto: UpdateTenantDto) =>
    api.patch<Tenant>(`/backoffice/tenants/${id}`, dto),

  delete: (id: string) => api.delete(`/backoffice/tenants/${id}`),
};
