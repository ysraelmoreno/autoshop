import { Inject, Injectable } from '@nestjs/common';
import type { Permission } from '../../domain/value-objects/permission.vo';
import type { IRoleRepository } from '../../domain/repositories/role.repository.interface';
import type { PolicyContext } from '../../application/ports/out/policy-evaluator.interface';
import type { PolicyDecision } from '../../domain/policies/policy-decision';
import type { PolicyRule } from '../../domain/policies/policy-rule.interface';
import { ROLE_REPOSITORY } from '../../application/constants';

@Injectable()
export class RbacPolicyRule implements PolicyRule {
  readonly name = 'RBAC';

  constructor(
    @Inject(ROLE_REPOSITORY) private readonly roleRepository: IRoleRepository,
  ) {}

  async evaluate(
    context: PolicyContext,
    permission: Permission,
  ): Promise<PolicyDecision> {
    const role = await this.roleRepository.findById(
      context.tenantId,
      context.roleId,
    );
    if (!role) return 'DENY';

    if (
      context.branchId != null &&
      role.branchId != null &&
      role.branchId !== context.branchId
    ) {
      return 'DENY';
    }

    if (
      context.departmentId != null &&
      role.departmentId != null &&
      role.departmentId !== context.departmentId
    ) {
      return 'DENY';
    }

    return role.hasPermission(permission) ? 'ALLOW' : 'DENY';
  }
}
