import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { IInviteRepository } from '../../domain/repositories/invite.repository.interface';
import type { ITenantRepository } from '../../../tenant/domain/repositories/tenant.repository.interface';
import type { IEmailService } from '../../../../shared/application/ports/email-service.interface';
import { InviteEntity } from '../../domain/entities/invite.entity';
import type { CreateInviteDto } from '../dto/create-invite.dto';
import type {
  ICreateInviteUseCase,
  CreateInviteResult,
} from '../ports/in/create-invite.usecase.port';
import { INVITE_REPOSITORY, EMAIL_SERVICE } from '../constants';
import { TENANT_REPOSITORY } from '../../../tenant/application/constants';

const INVITE_EXPIRY_DAYS = Number(process.env.INVITE_EXPIRY_DAYS ?? '7');
const FRONTEND_URL =
  process.env.BACKOFFICE_FRONTEND_URL ?? 'http://localhost:5174';

@Injectable()
export class CreateInviteUseCase implements ICreateInviteUseCase {
  constructor(
    @Inject(INVITE_REPOSITORY)
    private readonly inviteRepo: IInviteRepository,
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepo: ITenantRepository,
    @Inject(EMAIL_SERVICE)
    private readonly emailService: IEmailService,
  ) {}

  async execute(
    tenantId: string,
    dto: CreateInviteDto,
  ): Promise<CreateInviteResult> {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    const token = randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + INVITE_EXPIRY_DAYS);

    const invite = InviteEntity.create({
      id: randomUUID(),
      tenantId,
      email: dto.email.toLowerCase().trim(),
      roleName: dto.roleName ?? 'ADMIN',
      token,
      expiresAt,
      acceptedAt: null,
      revokedAt: null,
      createdAt: new Date(),
    });

    await this.inviteRepo.save(invite);

    const inviteUrl = `${FRONTEND_URL}/invite/${token}`;
    await this.emailService.sendInvite({
      to: invite.email,
      tenantName: tenant.tradeName,
      inviteUrl,
      roleName: invite.roleName,
    });

    return { inviteId: invite.id, token };
  }
}
