export interface IRemoveUserMembershipUseCase {
  execute(userId: string, membershipId: string): Promise<void>;
}
