import { api } from "../../../lib/api";
import type {
  CreateInviteDto,
  CreateInviteResponse,
  Invite,
} from "../types/team.types";

export const teamService = {
  listInvites: () => api.get<Invite[]>("/team/invites"),

  createInvite: (dto: CreateInviteDto) =>
    api.post<CreateInviteResponse>("/team/invites", dto),

  revokeInvite: (inviteId: string) =>
    api.delete<void>(`/team/invites/${inviteId}`),

  resendInvite: (inviteId: string) =>
    api.post<{ newToken: string }>(`/team/invites/${inviteId}/resend`, {}),

  createMember: (dto: {
    email: string;
    password: string;
    roleName?: string;
    branchId?: string;
    departmentId?: string;
  }) => api.post<{ userId: string }>("/team/members", dto),
};
