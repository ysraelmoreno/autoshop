export interface CurrentUserDto {
  userId: string;
  email: string;
  tenantId: string;
  branchId: string | null;
  roleName: string;
  permissions: string[];
  onboardingCompleted: boolean;
}

export interface IGetCurrentUserUseCase {
  execute(userId: string, tenantId: string, email: string): Promise<CurrentUserDto>;
}
