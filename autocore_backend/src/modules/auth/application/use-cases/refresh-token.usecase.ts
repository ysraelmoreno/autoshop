import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import type { IRefreshTokenUseCase } from '../ports/in/refresh-token.usecase.port';
import type {
  ITokenService,
  TokenPair,
} from '../ports/out/token-service.interface';
import type { IRefreshTokenStore } from '../ports/out/refresh-token-store.interface';
import { REFRESH_TOKEN_STORE, TOKEN_SERVICE } from '../constants';

@Injectable()
export class RefreshTokenUseCase implements IRefreshTokenUseCase {
  constructor(
    @Inject(TOKEN_SERVICE) private readonly tokenService: ITokenService,
    @Inject(REFRESH_TOKEN_STORE)
    private readonly store: IRefreshTokenStore,
  ) {}

  async execute(refreshToken: string): Promise<TokenPair> {
    const claims = await this.tokenService.verifyRefreshToken(refreshToken);
    if (!claims) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const tokenHash = hashToken(refreshToken);
    const stored = await this.store.findByTokenHash(tokenHash);

    if (!stored) {
      throw new UnauthorizedException('Refresh token not recognized');
    }

    if (stored.revokedAt) {
      await this.store.revokeFamily(stored.family);
      throw new UnauthorizedException(
        'Refresh token reuse detected — all sessions in this family have been revoked',
      );
    }

    await this.store.revokeByTokenHash(tokenHash);

    const payload = {
      userId: claims.userId,
      tenantId: claims.tenantId,
      email: claims.email,
      branchId: claims.branchId,
    };

    const [accessToken, newRefresh] = await Promise.all([
      this.tokenService.generateAccessToken(payload),
      this.tokenService.generateRefreshToken(payload, stored.family),
    ]);

    await this.store.save({
      id: newRefresh.jti,
      userId: claims.userId,
      tokenHash: hashToken(newRefresh.token),
      family: stored.family,
      expiresAt: newRefresh.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    });

    return {
      accessToken,
      refreshToken: newRefresh.token,
      expiresInSeconds: 3600,
    };
  }
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
