export type InviteStatus = "pending" | "accepted" | "revoked" | "expired";

export interface Invite {
  id: string;
  email: string;
  roleName: string;
  status: InviteStatus;
  expiresAt: string;
  createdAt: string;
}

export interface CreateInviteDto {
  email: string;
  roleName?: string;
}

export interface CreateInviteResponse {
  inviteId: string;
  token: string;
}

export type TeamRole = "ADMIN" | "MANAGER" | "STAFF";

export const TEAM_ROLES: TeamRole[] = ["ADMIN", "MANAGER", "STAFF"];

export const TEAM_ROLE_LABELS: Record<TeamRole, string> = {
  ADMIN: "Administrador",
  MANAGER: "Gerente",
  STAFF: "Funcionário",
};

export const INVITE_STATUS_LABELS: Record<InviteStatus, string> = {
  pending: "Pendente",
  accepted: "Aceito",
  revoked: "Revogado",
  expired: "Expirado",
};
