import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IInviteRepository } from '../../domain/repositories/invite.repository.interface';
import type { IPasswordHasher } from '../../../auth/application/ports/out/password-hasher.interface';
import type { ITokenService } from '../../../auth/application/ports/out/token-service.interface';
import type { IRefreshTokenStore } from '../../../auth/application/ports/out/refresh-token-store.interface';
import { Permission } from '../../../auth/domain/value-objects/permission.vo';
import type { AcceptInviteDto } from '../dto/accept-invite.dto';
import type {
  IAcceptInviteUseCase,
  AcceptInviteResult,
} from '../ports/in/accept-invite.usecase.port';
import { INVITE_REPOSITORY } from '../constants';
import {
  PASSWORD_HASHER,
  REFRESH_TOKEN_STORE,
  TOKEN_SERVICE,
} from '../../../auth/application/constants';

const DEFAULT_ADMIN_PERMISSIONS: Permission[] = [
  Permission.create('service-order', 'read'),
  Permission.create('service-order', 'create'),
  Permission.create('service-order', 'approve'),
  Permission.create('service-order', 'manage'),
  Permission.create('service-order', 'cancel'),
  Permission.create('clients', 'read'),
  Permission.create('clients', 'create'),
  Permission.create('clients', 'update'),
  Permission.create('clients', 'delete'),
  Permission.create('inventory', 'read'),
  Permission.create('inventory', 'create'),
  Permission.create('inventory', 'update'),
  Permission.create('inventory', 'delete'),
  Permission.create('vehicles', 'read'),
  Permission.create('vehicles', 'create'),
  Permission.create('vehicles', 'update'),
  Permission.create('vehicles', 'delete'),
  Permission.create('branches', 'read'),
  Permission.create('branches', 'create'),
  Permission.create('branches', 'update'),
  Permission.create('branches', 'delete'),
  Permission.create('users', 'create'),
  Permission.create('users', 'read'),
  Permission.create('users', 'update'),
  Permission.create('users', 'delete'),
];

@Injectable()
export class AcceptInviteUseCase implements IAcceptInviteUseCase {
  constructor(
    @Inject(INVITE_REPOSITORY)
    private readonly inviteRepo: IInviteRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    @Inject(REFRESH_TOKEN_STORE)
    private readonly refreshTokenStore: IRefreshTokenStore,
    private readonly prisma: PrismaService,
  ) {}

  async execute(dto: AcceptInviteDto): Promise<AcceptInviteResult> {
    const invite = await this.inviteRepo.findByToken(dto.token);

    if (!invite) {
      throw new UnauthorizedException('Convite inválido ou expirado');
    }
    if (invite.isAccepted) {
      throw new UnauthorizedException('Este convite já foi utilizado');
    }
    if (invite.isRevoked) {
      throw new UnauthorizedException('Este convite foi revogado');
    }
    if (invite.isExpired) {
      throw new UnauthorizedException('Este convite expirou');
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);

    const existingUser = await this.prisma.user.findUnique({
      where: { email: invite.email },
    });

    const userId = existingUser?.id ?? randomUUID();
    const roleId = randomUUID();
    const membershipId = randomUUID();

    const permissionsJson = DEFAULT_ADMIN_PERMISSIONS.map((p) => p.toString());

    await this.prisma.$transaction(async (tx) => {
      if (!existingUser) {
        await tx.user.create({
          data: {
            id: userId,
            version: 1,
            email: invite.email,
            passwordHash,
          },
        });
      }

      const existingMembership = await tx.tenantMembership.findFirst({
        where: { userId, tenantId: invite.tenantId },
      });

      if (!existingMembership) {
        await tx.role.create({
          data: {
            id: roleId,
            tenantId: invite.tenantId,
            version: 1,
            name: invite.roleName,
            permissions: permissionsJson,
          },
        });

        await tx.tenantMembership.create({
          data: {
            id: membershipId,
            userId,
            tenantId: invite.tenantId,
            version: 1,
            roleId,
          },
        });
      }

      await tx.invite.update({
        where: { id: invite.id },
        data: { acceptedAt: new Date() },
      });
    });

    const accessToken = await this.tokenService.generateAccessToken({
      userId,
      tenantId: invite.tenantId,
      email: invite.email,
    });

    const refreshResult = await this.tokenService.generateRefreshToken({
      userId,
      tenantId: invite.tenantId,
      email: invite.email,
    });

    await this.refreshTokenStore.save({
      id: refreshResult.jti,
      userId,
      tokenHash: createHash('sha256').update(refreshResult.token).digest('hex'),
      family: refreshResult.family,
      expiresAt: refreshResult.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    });

    return {
      accessToken,
      refreshToken: refreshResult.token,
      tenantId: invite.tenantId,
    };
  }
}
