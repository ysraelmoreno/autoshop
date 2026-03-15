import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import type { IUserRepository } from '../../domain/repositories/user.repository.interface';
import type { ITenantMembershipRepository } from '../../domain/repositories/tenant-membership.repository.interface';
import type { ISelectTenantUseCase } from '../ports/in/select-tenant.usecase.port';
import type {
  ITokenService,
  TokenPair,
} from '../ports/out/token-service.interface';
import type { IRefreshTokenStore } from '../ports/out/refresh-token-store.interface';
import {
  REFRESH_TOKEN_STORE,
  TENANT_MEMBERSHIP_REPOSITORY,
  TOKEN_SERVICE,
  USER_REPOSITORY,
} from '../constants';

@Injectable()
export class SelectTenantUseCase implements ISelectTenantUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(TENANT_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: ITenantMembershipRepository,
    @Inject(TOKEN_SERVICE) private readonly tokenService: ITokenService,
    @Inject(REFRESH_TOKEN_STORE)
    private readonly refreshTokenStore: IRefreshTokenStore,
  ) {}

  async execute(userId: string, tenantId: string): Promise<TokenPair> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const membership = await this.membershipRepository.findByUserAndTenant(
      userId,
      tenantId,
    );
    if (!membership) {
      throw new Error('User has no membership in this tenant');
    }

    const payload = {
      userId: user.id,
      tenantId: membership.tenantId,
      email: user.email,
      branchId: membership.branchId,
    };

    const [accessToken, refreshResult] = await Promise.all([
      this.tokenService.generateAccessToken(payload),
      this.tokenService.generateRefreshToken(payload),
    ]);

    await this.refreshTokenStore.save({
      id: refreshResult.jti,
      userId: user.id,
      tokenHash: createHash('sha256')
        .update(refreshResult.token)
        .digest('hex'),
      family: refreshResult.family,
      expiresAt: refreshResult.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    });

    return {
      accessToken,
      refreshToken: refreshResult.token,
      expiresInSeconds: 3600,
    };
  }
}
