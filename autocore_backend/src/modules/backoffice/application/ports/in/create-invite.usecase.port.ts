import type { CreateInviteDto } from '../../dto/create-invite.dto';

export interface CreateInviteResult {
  inviteId: string;
  token: string;
}

export interface ICreateInviteUseCase {
  execute(tenantId: string, dto: CreateInviteDto): Promise<CreateInviteResult>;
}
