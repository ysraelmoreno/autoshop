export interface IResendInviteUseCase {
  execute(tenantId: string, inviteId: string): Promise<{ newToken: string }>;
}
