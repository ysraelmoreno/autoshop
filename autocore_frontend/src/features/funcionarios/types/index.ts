export const EMPLOYEE_POSITIONS = [
  "MECHANIC",
  "ELECTRICIAN",
  "BODY_SHOP",
  "PAINTER",
  "DIAGNOSTICIAN",
  "ATTENDANT",
  "MANAGER",
] as const;

export type EmployeePosition = (typeof EMPLOYEE_POSITIONS)[number];

export const POSITION_LABELS: Record<EmployeePosition, string> = {
  MECHANIC: "Mecânico",
  ELECTRICIAN: "Eletricista",
  BODY_SHOP: "Funileiro",
  PAINTER: "Pintor",
  DIAGNOSTICIAN: "Diagnosticador",
  ATTENDANT: "Atendente",
  MANAGER: "Gerente",
};

export interface EmployeeSummary {
  id: string;
  userId: string;
  displayName: string;
  position: EmployeePosition;
  specializations: string[];
  branchId: string | null;
  departmentId: string | null;
  isActive: boolean;
  version: number;
}

export interface CreateEmployeeDto {
  email: string;
  password: string;
  displayName: string;
  position: string;
  specializations?: string[];
  branchId?: string | null;
  departmentId?: string | null;
}
