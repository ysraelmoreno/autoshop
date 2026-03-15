import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Inject,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { LoginDto } from '../../application/dto/login.dto';
import { SelectTenantDto } from '../../application/dto/select-tenant.dto';
import type {
  LoginResponseDto,
  TokenResponseDto,
} from '../../application/dto/token-response.dto';
import {
  GET_CURRENT_USER_USE_CASE,
  LIST_TENANTS_USE_CASE,
  LOGIN_USE_CASE,
  REFRESH_TOKEN_USE_CASE,
  SELECT_TENANT_USE_CASE,
} from '../../application/constants';
import type { ILoginUseCase } from '../../application/ports/in/login.usecase.port';
import type { IRefreshTokenUseCase } from '../../application/ports/in/refresh-token.usecase.port';
import type { ISelectTenantUseCase } from '../../application/ports/in/select-tenant.usecase.port';
import type {
  IListTenantsUseCase,
  TenantMembershipInfo,
} from '../../application/ports/in/list-tenants.usecase.port';
import type {
  CurrentUserDto,
  IGetCurrentUserUseCase,
} from '../../application/ports/in/get-current-user.usecase.port';
import type { AuthTokenPayload } from '../../application/ports/out/token-service.interface';

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(LOGIN_USE_CASE) private readonly loginUseCase: ILoginUseCase,
    @Inject(REFRESH_TOKEN_USE_CASE)
    private readonly refreshTokenUseCase: IRefreshTokenUseCase,
    @Inject(SELECT_TENANT_USE_CASE)
    private readonly selectTenantUseCase: ISelectTenantUseCase,
    @Inject(LIST_TENANTS_USE_CASE)
    private readonly listTenantsUseCase: IListTenantsUseCase,
    @Inject(GET_CURRENT_USER_USE_CASE)
    private readonly getCurrentUserUseCase: IGetCurrentUserUseCase,
  ) {}

  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @Post('login')
  async login(@Body() dto: LoginDto): Promise<LoginResponseDto> {
    const result = await this.loginUseCase.execute(dto);
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresInSeconds,
      memberships: result.memberships,
    };
  }

  /**
   * Public self-registration is disabled (US-ONB-003).
   * Register users via:
   *  - POST /backoffice/tenants (with owner) — SuperAdmin
   *  - POST /backoffice/accept-invite — Invite flow
   *  - POST /backoffice/tenants/:tenantId/members — SuperAdmin
   */
  @Post('register')
  @HttpCode(410)
  register() {
    return {
      statusCode: 410,
      message:
        'Public registration is disabled. Use the invite flow or backoffice to create users.',
      alternatives: [
        'POST /backoffice/tenants (with owner field)',
        'POST /backoffice/accept-invite',
        'POST /backoffice/tenants/:tenantId/members',
      ],
    };
  }

  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @Post('refresh')
  async refresh(
    @Body() body: { refreshToken: string },
  ): Promise<TokenResponseDto> {
    const result = await this.refreshTokenUseCase.execute(body.refreshToken);
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresInSeconds,
    };
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('select-tenant')
  async selectTenant(
    @Body() dto: SelectTenantDto,
    @Req() req: Request & { user: AuthTokenPayload },
  ): Promise<TokenResponseDto> {
    const result = await this.selectTenantUseCase.execute(
      req.user.userId,
      dto.tenantId,
    );
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresInSeconds,
    };
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('tenants')
  async listTenants(
    @Req() req: Request & { user: AuthTokenPayload },
  ): Promise<TenantMembershipInfo[]> {
    return this.listTenantsUseCase.execute(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  async me(
    @Req() req: Request & { user: AuthTokenPayload },
  ): Promise<CurrentUserDto> {
    const { userId, tenantId, email } = req.user;
    if (!tenantId) throw new ForbiddenException('No tenant in token');
    return this.getCurrentUserUseCase.execute(userId, tenantId, email);
  }
}
