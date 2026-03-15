import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IInviteRepository } from '../../domain/repositories/invite.repository.interface';
import type { ITenantRepository } from '../../../tenant/domain/repositories/tenant.repository.interface';
import type { IEmailService } from '../../../../shared/application/ports/email-service.interface';
import { InviteEntity } from '../../domain/entities/invite.entity';
import type { IResendInviteUseCase } from '../ports/in/resend-invite.usecase.port';
import { INVITE_REPOSITORY, EMAIL_SERVICE } from '../constants';
import { TENANT_REPOSITORY } from '../../../tenant/application/constants';

const INVITE_EXPIRY_DAYS = Number(process.env.INVITE_EXPIRY_DAYS ?? '7');
const FRONTEND_URL =
  process.env.BACKOFFICE_FRONTEND_URL ?? 'http://localhost:5174';

@Injectable()
export class ResendInviteUseCase implements IResendInviteUseCase {
  constructor(
    @Inject(INVITE_REPOSITORY)
    private readonly inviteRepo: IInviteRepository,
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepo: ITenantRepository,
    @Inject(EMAIL_SERVICE)
    private readonly emailService: IEmailService,
    private readonly prisma: PrismaService,
  ) {}

  async execute(
    tenantId: string,
    inviteId: string,
  ): Promise<{ newToken: string }> {
    const invites = await this.inviteRepo.findByTenant(tenantId);
    const oldInvite = invites.find((i) => i.id === inviteId);

    if (!oldInvite) {
      throw new NotFoundException('Convite não encontrado');
    }

    if (oldInvite.isAccepted) {
      throw new Error('Convite já foi aceito, não pode ser reenviado');
    }

    await this.inviteRepo.markRevoked(inviteId);

    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    const newToken = randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + INVITE_EXPIRY_DAYS);

    const newInvite = InviteEntity.create({
      id: randomUUID(),
      tenantId,
      email: oldInvite.email,
      roleName: oldInvite.roleName,
      token: newToken,
      expiresAt,
      acceptedAt: null,
      revokedAt: null,
      createdAt: new Date(),
    });

    await this.inviteRepo.save(newInvite);

    const inviteUrl = `${FRONTEND_URL}/invite/${newToken}`;
    await this.emailService.sendInvite({
      to: newInvite.email,
      tenantName: tenant.tradeName,
      inviteUrl,
      roleName: newInvite.roleName,
    });

    return { newToken };
  }
}
