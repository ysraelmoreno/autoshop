export interface IRevokeInviteUseCase {
  execute(tenantId: string, inviteId: string): Promise<void>;
}
