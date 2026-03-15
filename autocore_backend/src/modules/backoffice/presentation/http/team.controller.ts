import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import type { ICreateInviteUseCase } from '../../application/ports/in/create-invite.usecase.port';
import type { IListInvitesUseCase } from '../../application/ports/in/list-invites.usecase.port';
import type { IRevokeInviteUseCase } from '../../application/ports/in/revoke-invite.usecase.port';
import type { IResendInviteUseCase } from '../../application/ports/in/resend-invite.usecase.port';
import type { IRegisterUseCase } from '../../../auth/application/ports/in/register.usecase.port';
import type { ICompleteOnboardingUseCase } from '../../application/use-cases/complete-onboarding.usecase';
import { CreateInviteDto } from '../../application/dto/create-invite.dto';
import { CreateMemberDto } from '../../application/dto/create-member.dto';
import { RequirePermission } from '../../../auth/presentation/decorators/require-permission.decorator';
import {
  CREATE_INVITE_USE_CASE,
  LIST_INVITES_USE_CASE,
  REVOKE_INVITE_USE_CASE,
  RESEND_INVITE_USE_CASE,
  COMPLETE_ONBOARDING_USE_CASE,
} from '../../application/constants';
import { REGISTER_USE_CASE } from '../../../auth/application/constants';
import type { AuthTokenPayload } from '../../../auth/application/ports/out/token-service.interface';

/**
 * Tenant-scoped team management.
 * Protected by JWT (tenant user) + permission check.
 * The tenantId comes from the JWT payload, not from a URL param,
 * ensuring users can only manage their own tenant.
 */
@Controller('team')
@UseGuards(AuthGuard('jwt'))
export class TeamController {
  constructor(
    @Inject(CREATE_INVITE_USE_CASE)
    private readonly createInviteUseCase: ICreateInviteUseCase,
    @Inject(LIST_INVITES_USE_CASE)
    private readonly listInvitesUseCase: IListInvitesUseCase,
    @Inject(REVOKE_INVITE_USE_CASE)
    private readonly revokeInviteUseCase: IRevokeInviteUseCase,
    @Inject(RESEND_INVITE_USE_CASE)
    private readonly resendInviteUseCase: IResendInviteUseCase,
    @Inject(REGISTER_USE_CASE)
    private readonly registerUseCase: IRegisterUseCase,
    @Inject(COMPLETE_ONBOARDING_USE_CASE)
    private readonly completeOnboardingUseCase: ICompleteOnboardingUseCase,
  ) {}

  private getTenantId(req: Request): string {
    return (req as Request & { user: AuthTokenPayload }).user.tenantId;
  }

  // ── Invites ────────────────────────────────────────────────────────

  @Throttle({ default: { ttl: 60_000, limit: 20 } })
  @RequirePermission('users:create')
  @Post('invites')
  async createInvite(@Req() req: Request, @Body() dto: CreateInviteDto) {
    return this.createInviteUseCase.execute(this.getTenantId(req), dto);
  }

  @RequirePermission('users:read')
  @Get('invites')
  async listInvites(@Req() req: Request) {
    return this.listInvitesUseCase.execute(this.getTenantId(req));
  }

  @RequirePermission('users:create')
  @Delete('invites/:inviteId')
  async revokeInvite(
    @Req() req: Request,
    @Param('inviteId') inviteId: string,
  ) {
    await this.revokeInviteUseCase.execute(this.getTenantId(req), inviteId);
    return { revoked: true };
  }

  @Throttle({ default: { ttl: 60_000, limit: 20 } })
  @RequirePermission('users:create')
  @Post('invites/:inviteId/resend')
  async resendInvite(
    @Req() req: Request,
    @Param('inviteId') inviteId: string,
  ) {
    return this.resendInviteUseCase.execute(this.getTenantId(req), inviteId);
  }

  // ── Direct registration ────────────────────────────────────────────

  @Throttle({ default: { ttl: 60_000, limit: 20 } })
  @RequirePermission('users:create')
  @Post('members')
  async createMember(@Req() req: Request, @Body() dto: CreateMemberDto) {
    return this.registerUseCase.execute({
      email: dto.email,
      password: dto.password,
      tenantId: this.getTenantId(req),
      roleName: dto.roleName,
      branchId: dto.branchId,
      departmentId: dto.departmentId,
    });
  }

  // ── Onboarding ─────────────────────────────────────────────────────

  @Post('complete-onboarding')
  async completeOnboarding(@Req() req: Request) {
    await this.completeOnboardingUseCase.execute(this.getTenantId(req));
    return { completed: true };
  }
}
