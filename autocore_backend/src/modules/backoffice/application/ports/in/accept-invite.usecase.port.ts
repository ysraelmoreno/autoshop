import type { AcceptInviteDto } from '../../dto/accept-invite.dto';

export interface AcceptInviteResult {
  accessToken: string;
  refreshToken: string;
  tenantId: string;
}

export interface IAcceptInviteUseCase {
  execute(dto: AcceptInviteDto): Promise<AcceptInviteResult>;
}
