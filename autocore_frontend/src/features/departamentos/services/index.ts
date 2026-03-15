import { api } from "../../../lib/api";
import type { CreateDepartmentDto, DepartmentSummary } from "../types";

export const departmentService = {
  list: (params?: { isActive?: boolean; type?: string }) => {
    const query = new URLSearchParams();
    if (params?.isActive !== undefined)
      query.set("isActive", String(params.isActive));
    if (params?.type) query.set("type", params.type);
    const qs = query.toString();
    return api.get<DepartmentSummary[]>(
      `/departments${qs ? `?${qs}` : ""}`,
    );
  },

  getById: (id: string) =>
    api.get<DepartmentSummary>(`/departments/${id}`),

  create: (dto: CreateDepartmentDto) =>
    api.post<DepartmentSummary>("/departments", dto),

  deactivate: (id: string) =>
    api.patch<DepartmentSummary>(`/departments/${id}/deactivate`, {}),

  activate: (id: string) =>
    api.patch<DepartmentSummary>(`/departments/${id}/activate`, {}),

  rename: (id: string, name: string) =>
    api.patch<DepartmentSummary>(`/departments/${id}/rename`, { name }),
};
