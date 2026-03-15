import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import type {
  AuthTokenPayload,
  ITokenService,
  RefreshTokenClaims,
} from '../../application/ports/out/token-service.interface';

const ACCESS_EXPIRES = '1h';
const REFRESH_EXPIRES = '7d';
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class JwtTokenService implements ITokenService {
  constructor(private readonly jwtService: JwtService) {}

  async generateAccessToken(payload: AuthTokenPayload): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: payload.userId,
        tenantId: payload.tenantId,
        email: payload.email,
        branchId: payload.branchId ?? null,
      },
      { expiresIn: ACCESS_EXPIRES },
    );
  }

  async generateRefreshToken(
    payload: AuthTokenPayload,
    family?: string,
  ): Promise<{ token: string; jti: string; family: string; expiresAt: Date }> {
    const jti = randomUUID();
    const tokenFamily = family ?? randomUUID();
    const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);

    const token = await this.jwtService.signAsync(
      {
        sub: payload.userId,
        tenantId: payload.tenantId,
        email: payload.email,
        branchId: payload.branchId ?? null,
        type: 'refresh',
        jti,
        family: tokenFamily,
      },
      { expiresIn: REFRESH_EXPIRES },
    );

    return { token, jti, family: tokenFamily, expiresAt };
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenClaims | null> {
    try {
      const decoded = await this.jwtService.verifyAsync<{
        sub: string;
        tenantId: string;
        email: string;
        branchId?: string | null;
        type?: string;
        jti?: string;
        family?: string;
      }>(token);
      if (decoded.type !== 'refresh') return null;
      return {
        userId: decoded.sub,
        tenantId: decoded.tenantId,
        email: decoded.email,
        branchId: decoded.branchId ?? null,
        jti: decoded.jti ?? '',
        family: decoded.family ?? '',
      };
    } catch {
      return null;
    }
  }
}
