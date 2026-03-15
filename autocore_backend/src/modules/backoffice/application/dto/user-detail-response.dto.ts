export interface UserMembershipDetailDto {
  id: string;
  tenantId: string;
  tenantTradeName: string;
  roleId: string;
  roleName: string;
  branchId: string | null;
  departmentId: string | null;
  createdAt: string;
}

export interface UserDetailResponseDto {
  id: string;
  email: string;
  createdAt: string;
  memberships: UserMembershipDetailDto[];
}
