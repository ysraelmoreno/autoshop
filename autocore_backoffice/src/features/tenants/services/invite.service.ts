import { api } from "../../../lib/api";

export interface Invite {
  id: string;
  email: string;
  roleName: string;
  status: "pending" | "accepted" | "revoked" | "expired";
  expiresAt: string;
  createdAt: string;
}

export interface CreateInviteDto {
  email: string;
  roleName?: string;
}

export interface AcceptInviteDto {
  token: string;
  password: string;
}

export interface AcceptInviteResponse {
  accessToken: string;
  refreshToken: string;
  tenantId: string;
}

export const inviteService = {
  list: (tenantId: string) =>
    api.get<Invite[]>(`/backoffice/tenants/${tenantId}/invites`),

  create: (tenantId: string, dto: CreateInviteDto) =>
    api.post<{ inviteId: string; token: string }>(
      `/backoffice/tenants/${tenantId}/invites`,
      dto,
    ),

  revoke: (tenantId: string, inviteId: string) =>
    api.delete(`/backoffice/tenants/${tenantId}/invites/${inviteId}`),

  resend: (tenantId: string, inviteId: string) =>
    api.post<{ newToken: string }>(
      `/backoffice/tenants/${tenantId}/invites/${inviteId}/resend`,
      {},
    ),

  accept: (dto: AcceptInviteDto) =>
    api.post<AcceptInviteResponse>("/backoffice/accept-invite", dto),
};
