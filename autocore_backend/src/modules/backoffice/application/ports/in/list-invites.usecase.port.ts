export interface InviteResponseDto {
  id: string;
  email: string;
  roleName: string;
  status: 'pending' | 'accepted' | 'revoked' | 'expired';
  expiresAt: string;
  createdAt: string;
}

export interface IListInvitesUseCase {
  execute(tenantId: string): Promise<InviteResponseDto[]>;
}
