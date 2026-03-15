import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IRevokeInviteUseCase } from '../ports/in/revoke-invite.usecase.port';
import { INVITE_REPOSITORY } from '../constants';
import type { IInviteRepository } from '../../domain/repositories/invite.repository.interface';

@Injectable()
export class RevokeInviteUseCase implements IRevokeInviteUseCase {
  constructor(
    @Inject(INVITE_REPOSITORY)
    private readonly inviteRepo: IInviteRepository,
  ) {}

  async execute(tenantId: string, inviteId: string): Promise<void> {
    const invites = await this.inviteRepo.findByTenant(tenantId);
    const invite = invites.find((i) => i.id === inviteId);

    if (!invite) {
      throw new NotFoundException('Convite não encontrado');
    }

    if (!invite.isPending) {
      throw new Error('Apenas convites pendentes podem ser revogados');
    }

    await this.inviteRepo.markRevoked(inviteId);
  }
}
