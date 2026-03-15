import { Inject, Injectable } from '@nestjs/common';
import type { IInviteRepository } from '../../domain/repositories/invite.repository.interface';
import type {
  IListInvitesUseCase,
  InviteResponseDto,
} from '../ports/in/list-invites.usecase.port';
import { INVITE_REPOSITORY } from '../constants';
import type { InviteEntity } from '../../domain/entities/invite.entity';

@Injectable()
export class ListInvitesUseCase implements IListInvitesUseCase {
  constructor(
    @Inject(INVITE_REPOSITORY)
    private readonly inviteRepo: IInviteRepository,
  ) {}

  async execute(tenantId: string): Promise<InviteResponseDto[]> {
    const invites = await this.inviteRepo.findByTenant(tenantId);
    return invites.map(toDto);
  }
}

function toDto(invite: InviteEntity): InviteResponseDto {
  let status: InviteResponseDto['status'];
  if (invite.isAccepted) status = 'accepted';
  else if (invite.isRevoked) status = 'revoked';
  else if (invite.isExpired) status = 'expired';
  else status = 'pending';

  return {
    id: invite.id,
    email: invite.email,
    roleName: invite.roleName,
    status,
    expiresAt: invite.expiresAt.toISOString(),
    createdAt: invite.createdAt.toISOString(),
  };
}
