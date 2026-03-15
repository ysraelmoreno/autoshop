import { UserAggregate } from '../../domain/aggregates/user.aggregate';
import { TenantMembership } from '../../domain/entities/tenant-membership.entity';
import type { IUserRepository } from '../../domain/repositories/user.repository.interface';
import type { ITenantMembershipRepository } from '../../domain/repositories/tenant-membership.repository.interface';
import type { IPasswordHasher } from '../ports/out/password-hasher.interface';
import type { ITokenService } from '../ports/out/token-service.interface';
import type { IRefreshTokenStore } from '../ports/out/refresh-token-store.interface';
import { LoginUseCase } from './login.usecase';

describe('LoginUseCase (unit, no framework)', () => {
  const user = UserAggregate.create({
    id: 'user-1',
    version: 1,
    email: 'u@example.com',
    passwordHash: 'hashed',
  });

  const membership = TenantMembership.create({
    id: 'mem-1',
    tenantId: 'tenant-1',
    version: 1,
    userId: 'user-1',
    roleId: 'role-1',
    branchId: null,
  });

  const mockUserRepository: IUserRepository = {
    findByEmail: async () => await Promise.resolve(user),
    findById: async () => await Promise.resolve(user),
    save: async () => await Promise.resolve(),
  };

  const mockMembershipRepository: ITenantMembershipRepository = {
    findByUserAndTenant: async () => await Promise.resolve(membership),
    findAllByUser: async () => await Promise.resolve([membership]),
    save: async () => await Promise.resolve(),
  };

  const mockPasswordHasher: IPasswordHasher = {
    hash: async () => await Promise.resolve('hashed'),
    compare: async () => await Promise.resolve(true),
  };

  const mockTokenService: ITokenService = {
    generateAccessToken: async () => await Promise.resolve('access'),
    generateRefreshToken: async () =>
      await Promise.resolve({
        token: 'refresh',
        jti: 'jti-1',
        family: 'family-1',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      }),
    verifyRefreshToken: async () => await Promise.resolve(null),
  };

  const mockRefreshTokenStore: IRefreshTokenStore = {
    save: async () => await Promise.resolve(),
    findByTokenHash: async () => await Promise.resolve(null),
    revokeByTokenHash: async () => await Promise.resolve(),
    revokeFamily: async () => await Promise.resolve(),
    deleteExpired: async () => await Promise.resolve(0),
  };

  it('returns tokens and memberships when credentials are valid', async () => {
    const useCase = new LoginUseCase(
      mockUserRepository,
      mockMembershipRepository,
      mockPasswordHasher,
      mockTokenService,
      mockRefreshTokenStore,
    );
    const result = await useCase.execute({
      email: 'u@example.com',
      password: 'secret',
    });
    expect(result.accessToken).toBe('access');
    expect(result.refreshToken).toBe('refresh');
    expect(result.expiresInSeconds).toBe(3600);
    expect(result.memberships).toHaveLength(1);
    expect(result.memberships[0].tenantId).toBe('tenant-1');
  });

  it('throws when user not found', async () => {
    const repoNoUser: IUserRepository = {
      ...mockUserRepository,
      findByEmail: async () => await Promise.resolve(null),
    };
    const useCase = new LoginUseCase(
      repoNoUser,
      mockMembershipRepository,
      mockPasswordHasher,
      mockTokenService,
      mockRefreshTokenStore,
    );
    await expect(
      useCase.execute({ email: 'u@example.com', password: 'secret' }),
    ).rejects.toThrow('Invalid credentials');
  });

  it('throws when password invalid', async () => {
    const wrongPassword: IPasswordHasher = {
      ...mockPasswordHasher,
      compare: async () => await Promise.resolve(false),
    };
    const useCase = new LoginUseCase(
      mockUserRepository,
      mockMembershipRepository,
      wrongPassword,
      mockTokenService,
      mockRefreshTokenStore,
    );
    await expect(
      useCase.execute({ email: 'u@example.com', password: 'wrong' }),
    ).rejects.toThrow('Invalid credentials');
  });

  it('throws when user has no memberships', async () => {
    const emptyMemberships: ITenantMembershipRepository = {
      ...mockMembershipRepository,
      findAllByUser: async () => await Promise.resolve([]),
    };
    const useCase = new LoginUseCase(
      mockUserRepository,
      emptyMemberships,
      mockPasswordHasher,
      mockTokenService,
      mockRefreshTokenStore,
    );
    await expect(
      useCase.execute({ email: 'u@example.com', password: 'secret' }),
    ).rejects.toThrow('User has no tenant memberships');
  });
});
