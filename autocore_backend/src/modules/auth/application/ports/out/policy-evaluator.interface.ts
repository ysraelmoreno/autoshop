import type { Permission } from '../../../domain/value-objects/permission.vo';
import type { PolicyContext } from '../../../domain/policies/policy-context';

export type { PolicyContext };

/**
 * Port (out): policy evaluator.
 * Supports RBAC today; PolicyContext is extensible for future ABAC rules.
 */
export interface IPolicyEvaluator {
  can(context: PolicyContext, permission: Permission): Promise<boolean>;
}
