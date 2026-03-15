import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';
import type { AuthTokenPayload } from '../../application/ports/out/token-service.interface';

export interface JwtPayload {
  sub: string;
  tenantId: string;
  email: string;
  branchId?: string | null;
}

/**
 * JWT strategy. Puts payload on request.user; TenantContextService reads request.user.tenantId.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(jwtSecret: string) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  validate(payload: JwtPayload): AuthTokenPayload {
    if (!payload.sub || !payload.tenantId || !payload.email) {
      throw new UnauthorizedException('Invalid token payload');
    }
    return {
      userId: payload.sub,
      tenantId: payload.tenantId,
      email: payload.email,
      branchId: payload.branchId ?? null,
    };
  }
}
