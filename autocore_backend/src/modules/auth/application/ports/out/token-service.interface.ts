/**
 * Port (out): token generation/verification. Domain/application do not depend on JWT.
 */
export interface AuthTokenPayload {
  userId: string;
  tenantId: string;
  email: string;
  branchId?: string | null;
}

export interface RefreshTokenClaims extends AuthTokenPayload {
  jti: string;
  family: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
}

export interface ITokenService {
  generateAccessToken(payload: AuthTokenPayload): Promise<string>;
  generateRefreshToken(
    payload: AuthTokenPayload,
    family?: string,
  ): Promise<{ token: string; jti: string; family: string; expiresAt: Date }>;
  verifyRefreshToken(token: string): Promise<RefreshTokenClaims | null>;
}
