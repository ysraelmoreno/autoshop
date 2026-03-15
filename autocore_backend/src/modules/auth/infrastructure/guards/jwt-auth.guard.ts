import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard that validates JWT and attaches user (with tenantId) to request.
 * TenantContextService then provides tenantId from request.user.tenantId.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
