export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  tenantId: string;
  branchId?: string;
}

export interface SelectTenantDto {
  tenantId: string;
}

export interface MembershipInfo {
  tenantId: string;
  roleId: string;
  branchId: string | null;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginResponse extends TokenResponse {
  memberships: MembershipInfo[];
}

export interface AuthUser {
  id: string;
  email: string;
  tenantId: string;
  branchId?: string | null;
  roleName?: string;
  permissions?: string[];
}

export interface MeResponse {
  userId: string;
  email: string;
  tenantId: string;
  branchId: string | null;
  roleName: string;
  permissions: string[];
  onboardingCompleted: boolean;
}

export interface TenantSummary {
  id: string;
  tradeName: string;
  legalName: string;
  enabledFeatures?: string[];
}
