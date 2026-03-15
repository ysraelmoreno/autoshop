import { BaseAggregate } from '../../../../shared/domain/base-aggregate';

/**
 * TenantMembership — associates a global User with a Tenant.
 * Holds the user's role and optional branch within that tenant.
 * Follows REGRA M2 (tenantId required).
 */
export class TenantMembership extends BaseAggregate {
  readonly userId: string;
  readonly roleId: string;
  readonly branchId: string | null;
  readonly departmentId: string | null;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    userId: string;
    roleId: string;
    branchId?: string | null;
    departmentId?: string | null;
  }) {
    super(props);
    this.userId = props.userId;
    this.roleId = props.roleId;
    this.branchId = props.branchId ?? null;
    this.departmentId = props.departmentId ?? null;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    userId: string;
    roleId: string;
    branchId?: string | null;
    departmentId?: string | null;
  }): TenantMembership {
    return new TenantMembership(props);
  }
}
