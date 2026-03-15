import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { ISuperAdminRepository } from '../../domain/repositories/super-admin.repository.interface';
import { SUPER_ADMIN_REPOSITORY } from '../../application/constants';

export interface SuperAdminJwtPayload {
  sub: string;
  email: string;
  type: 'super_admin';
}

/**
 * Guard that validates JWT contains type: 'super_admin' and that the subject
 * exists in the SuperAdmin table. Completely independent from tenant-scoped
 * JwtAuthGuard / JwtStrategy.
 */
@Injectable()
export class SuperAdminGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(SUPER_ADMIN_REPOSITORY)
    private readonly superAdminRepository: ISuperAdminRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(req);
    if (!token) throw new UnauthorizedException('Missing token');

    let payload: SuperAdminJwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<SuperAdminJwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid token');
    }

    if (payload.type !== 'super_admin') {
      throw new UnauthorizedException('Not a super admin token');
    }

    const admin = await this.superAdminRepository.findById(payload.sub);
    if (!admin) {
      throw new UnauthorizedException('Super admin not found');
    }

    (req as any).superAdmin = { id: admin.id, email: admin.email };
    return true;
  }

  private extractToken(req: Request): string | null {
    const header = req.headers.authorization;
    if (!header) return null;
    const [type, token] = header.split(' ');
    return type === 'Bearer' ? token : null;
  }
}
