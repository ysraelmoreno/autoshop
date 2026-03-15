export type TeamRole = "ADMIN" | "MANAGER" | "STAFF";

export const TEAM_ROLES: TeamRole[] = ["ADMIN", "MANAGER", "STAFF"];

export const TEAM_ROLE_LABELS: Record<TeamRole, string> = {
  ADMIN: "Administrador",
  MANAGER: "Gerente",
  STAFF: "Funcionário",
};
