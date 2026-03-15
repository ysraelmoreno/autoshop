export interface Account {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccountMembership {
  id: string;
  tenantId: string;
  tenantTradeName: string;
  roleId: string;
  roleName: string;
  branchId: string | null;
  departmentId: string | null;
  createdAt: string;
}

export interface AccountDetail {
  id: string;
  email: string;
  createdAt: string;
  memberships: AccountMembership[];
}

export interface AddMembershipDto {
  tenantId: string;
  roleId: string;
  branchId?: string;
  departmentId?: string;
}

export interface TenantOption {
  id: string;
  tradeName: string;
  legalName: string;
}

export interface RoleOption {
  id: string;
  name: string;
}
