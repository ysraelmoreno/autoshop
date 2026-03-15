import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { ITenantRepository } from '../../modules/tenant/domain/repositories/tenant.repository.interface';
import { TENANT_REPOSITORY } from '../../modules/tenant/application/constants';
import { REQUIRE_FEATURE_KEY } from './require-feature.decorator';

@Injectable()
export class FeatureGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: ITenantRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredFeature = this.reflector.getAllAndOverride<
      string | undefined
    >(REQUIRE_FEATURE_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredFeature) return true;

    const req = context.switchToHttp().getRequest<
      Request & {
        user?: { tenantId?: string };
        tenantId?: string;
      }
    >();

    const tenantId = req.user?.tenantId ?? req.tenantId;
    if (!tenantId) {
      throw new ForbiddenException('Tenant context required');
    }

    const tenant = await this.tenantRepository.findById(tenantId);
    if (!tenant) {
      throw new ForbiddenException('Tenant not found');
    }

    if (!tenant.hasFeature(requiredFeature)) {
      throw new ForbiddenException(
        `Feature "${requiredFeature}" is not available for this tenant`,
      );
    }

    return true;
  }
}
