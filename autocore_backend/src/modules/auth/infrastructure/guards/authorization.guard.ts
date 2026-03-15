import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import type { ITenantMembershipRepository } from '../../domain/repositories/tenant-membership.repository.interface';
import { Permission } from '../../domain/value-objects/permission.vo';
import type { IPolicyEvaluator } from '../../application/ports/out/policy-evaluator.interface';
import {
  POLICY_EVALUATOR,
  REQUIRE_PERMISSION,
  TENANT_MEMBERSHIP_REPOSITORY,
} from '../../application/constants';
import { Reflector } from '@nestjs/core';

/**
 * Guard that enforces permission from @RequirePermission().
 * Must run after JwtAuthGuard so request.user is set.
 * Loads TenantMembership to get the user's role in the current tenant.
 */
@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    @Inject(POLICY_EVALUATOR) private readonly policy: IPolicyEvaluator,
    @Inject(TENANT_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: ITenantMembershipRepository,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permissionStr = this.reflector.get<string | undefined>(
      REQUIRE_PERMISSION,
      context.getHandler(),
    );
    if (!permissionStr) return true;

    const req = context.switchToHttp().getRequest<
      Request & {
        user?: {
          userId: string;
          tenantId: string;
          email: string;
          branchId?: string | null;
          departmentId?: string | null;
        };
      }
    >();
    const userPayload = req.user;
    if (!userPayload?.userId || !userPayload?.tenantId) {
      throw new ForbiddenException('Unauthorized');
    }

    const membership = await this.membershipRepository.findByUserAndTenant(
      userPayload.userId,
      userPayload.tenantId,
    );
    if (!membership) {
      throw new ForbiddenException('No membership in this tenant');
    }

    const permission = Permission.fromString(permissionStr);
    const allowed = await this.policy.can(
      {
        userId: userPayload.userId,
        tenantId: membership.tenantId,
        roleId: membership.roleId,
        branchId: membership.branchId ?? userPayload.branchId ?? null,
        departmentId:
          membership.departmentId ?? userPayload.departmentId ?? null,
      },
      permission,
    );
    if (!allowed) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}
