import { Inject, Injectable } from '@nestjs/common';
import type { Permission } from '../../domain/value-objects/permission.vo';
import type { IRoleRepository } from '../../domain/repositories/role.repository.interface';
import type {
  IPolicyEvaluator,
  PolicyContext,
} from '../../application/ports/out/policy-evaluator.interface';
import { ROLE_REPOSITORY } from '../../application/constants';

/**
 * @deprecated Use CachedPolicyEngine + RbacPolicyRule instead (US-018).
 * Kept for reference; no longer wired as POLICY_EVALUATOR.
 */
@Injectable()
export class RbacPolicyEvaluator implements IPolicyEvaluator {
  constructor(
    @Inject(ROLE_REPOSITORY) private readonly roleRepository: IRoleRepository,
  ) {}

  async can(context: PolicyContext, permission: Permission): Promise<boolean> {
    const role = await this.roleRepository.findById(
      context.tenantId,
      context.roleId,
    );
    if (!role) return false;
    if (
      context.branchId != null &&
      role.branchId != null &&
      role.branchId !== context.branchId
    ) {
      return false;
    }
    return role.hasPermission(permission);
  }
}
