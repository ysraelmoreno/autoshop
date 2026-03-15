import { Body, Controller, Inject, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { IAcceptInviteUseCase } from '../../application/ports/in/accept-invite.usecase.port';
import { AcceptInviteDto } from '../../application/dto/accept-invite.dto';
import { ACCEPT_INVITE_USE_CASE } from '../../application/constants';

/**
 * Public controller for accepting invites.
 * Accessible from both autocore_frontend and autocore_backoffice.
 */
@Controller('invites')
export class InvitePublicController {
  constructor(
    @Inject(ACCEPT_INVITE_USE_CASE)
    private readonly acceptInviteUseCase: IAcceptInviteUseCase,
  ) {}

  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @Post('accept')
  async acceptInvite(@Body() dto: AcceptInviteDto) {
    return this.acceptInviteUseCase.execute(dto);
  }
}
