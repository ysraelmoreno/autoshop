export interface UserMembershipDto {
  tenantId: string;
  roleId: string;
}

export interface UserResponseDto {
  id: string;
  email: string;
  createdAt: string;
  memberships: UserMembershipDto[];
}
