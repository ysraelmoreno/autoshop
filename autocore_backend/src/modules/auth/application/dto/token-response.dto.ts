export interface MembershipDto {
  tenantId: string;
  roleId: string;
  branchId: string | null;
}

export class TokenResponseDto {
  accessToken!: string;
  refreshToken!: string;
  expiresIn!: number;
}

export class LoginResponseDto extends TokenResponseDto {
  memberships!: MembershipDto[];
}
