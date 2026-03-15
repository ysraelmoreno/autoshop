import { api } from "../../../lib/api";

export interface CreateBranchDto {
  name: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
}

export interface InviteTeamDto {
  email: string;
  roleName?: string;
}

export interface InviteTeamResponse {
  inviteId: string;
  token: string;
}

export interface CompleteOnboardingResponse {
  completed: true;
}

export const onboardingService = {
  createBranch: (dto: CreateBranchDto) =>
    api.post<{ id: string }>("/branches", dto),

  inviteTeamMember: (dto: InviteTeamDto) =>
    api.post<InviteTeamResponse>("/team/invites", dto),

  completeOnboarding: () =>
    api.post<CompleteOnboardingResponse>("/team/complete-onboarding", {}),
};
