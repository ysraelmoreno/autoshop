export interface UserRegistrationResult {
  userId: string;
}

export interface IUserRegistrationPort {
  registerUser(
    email: string,
    password: string,
    tenantId: string,
    branchId?: string | null,
    departmentId?: string | null,
  ): Promise<UserRegistrationResult>;
}
