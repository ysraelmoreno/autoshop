export const SYSTEM_DEPARTMENT_TYPES = [
  "WORKSHOP",
  "SALES",
  "HR",
  "FINANCE",
  "PARTS",
] as const;

export type SystemDepartmentType = (typeof SYSTEM_DEPARTMENT_TYPES)[number];

export const ALL_DEPARTMENT_TYPES = [
  ...SYSTEM_DEPARTMENT_TYPES,
  "CUSTOM",
] as const;

export type DepartmentType = (typeof ALL_DEPARTMENT_TYPES)[number];

export const DEPARTMENT_TYPE_LABELS: Record<DepartmentType, string> = {
  WORKSHOP: "Oficina",
  SALES: "Vendas",
  HR: "Recursos Humanos",
  FINANCE: "Financeiro",
  PARTS: "Peças",
  CUSTOM: "Personalizado",
};

export interface DepartmentSummary {
  id: string;
  name: string;
  type: DepartmentType;
  isActive: boolean;
  version: number;
}

export interface CreateDepartmentDto {
  name: string;
  type: string;
}
