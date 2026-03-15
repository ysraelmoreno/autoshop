import type { Permission } from '../value-objects/permission.vo';
import type { PolicyContext } from './policy-context';
import type { PolicyDecision } from './policy-decision';

/**
 * A single authorization rule. Multiple rules form a chain evaluated by the PolicyEngine.
 * Rules are ordered by priority; the first non-ABSTAIN decision wins.
 * Today only RbacPolicyRule exists; future ABAC rules plug in here.
 */
export interface PolicyRule {
  readonly name: string;
  evaluate(
    context: PolicyContext,
    permission: Permission,
  ): Promise<PolicyDecision>;
}
