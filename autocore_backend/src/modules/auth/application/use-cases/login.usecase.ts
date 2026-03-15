import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import type { IUserRepository } from '../../domain/repositories/user.repository.interface';
import type { ITenantMembershipRepository } from '../../domain/repositories/tenant-membership.repository.interface';
import type { LoginDto } from '../dto/login.dto';
import type {
  ILoginUseCase,
  LoginResult,
} from '../ports/in/login.usecase.port';
import type { IPasswordHasher } from '../ports/out/password-hasher.interface';
import type { ITokenService } from '../ports/out/token-service.interface';
import type { IRefreshTokenStore } from '../ports/out/refresh-token-store.interface';
import {
  PASSWORD_HASHER,
  REFRESH_TOKEN_STORE,
  TENANT_MEMBERSHIP_REPOSITORY,
  TOKEN_SERVICE,
  USER_REPOSITORY,
} from '../constants';

@Injectable()
export class LoginUseCase implements ILoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(TENANT_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: ITenantMembershipRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: IPasswordHasher,
    @Inject(TOKEN_SERVICE) private readonly tokenService: ITokenService,
    @Inject(REFRESH_TOKEN_STORE)
    private readonly refreshTokenStore: IRefreshTokenStore,
  ) {}

  async execute(dto: LoginDto): Promise<LoginResult> {
    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const valid = await this.passwordHasher.compare(
      dto.password,
      user.passwordHash,
    );
    if (!valid) {
      throw new Error('Invalid credentials');
    }

    const memberships = await this.membershipRepository.findAllByUser(user.id);
    if (memberships.length === 0) {
      throw new Error('User has no tenant memberships');
    }

    const primary = memberships[0];
    const payload = {
      userId: user.id,
      tenantId: primary.tenantId,
      email: user.email,
      branchId: primary.branchId,
    };

    const [accessToken, refreshResult] = await Promise.all([
      this.tokenService.generateAccessToken(payload),
      this.tokenService.generateRefreshToken(payload),
    ]);

    await this.refreshTokenStore.save({
      id: refreshResult.jti,
      userId: user.id,
      tokenHash: hashToken(refreshResult.token),
      family: refreshResult.family,
      expiresAt: refreshResult.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    });

    return {
      accessToken,
      refreshToken: refreshResult.token,
      expiresInSeconds: 3600,
      memberships: memberships.map((m) => ({
        tenantId: m.tenantId,
        roleId: m.roleId,
        branchId: m.branchId,
      })),
    };
  }
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
