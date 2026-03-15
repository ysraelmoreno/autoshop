import { api } from "../../../lib/api";
import type { CreateEmployeeDto, EmployeeSummary } from "../types";

export const employeeService = {
  list: (params?: { isActive?: boolean; position?: string }) => {
    const query = new URLSearchParams();
    if (params?.isActive !== undefined)
      query.set("isActive", String(params.isActive));
    if (params?.position) query.set("position", params.position);
    const qs = query.toString();
    return api.get<EmployeeSummary[]>(`/employees${qs ? `?${qs}` : ""}`);
  },

  getById: (id: string) => api.get<EmployeeSummary>(`/employees/${id}`),

  create: (dto: CreateEmployeeDto) =>
    api.post<EmployeeSummary>("/employees", dto),

  deactivate: (id: string) =>
    api.patch<EmployeeSummary>(`/employees/${id}/deactivate`, {}),

  activate: (id: string) =>
    api.patch<EmployeeSummary>(`/employees/${id}/activate`, {}),
};
