import { BaseAggregate } from '../../../../shared/domain/base-aggregate';
import type { Permission } from '../value-objects/permission.vo';
import type { RoleName } from '../value-objects/role-name.vo';

/**
 * Role aggregate. Holds permissions per module; branchId optional for branch restriction.
 */
export class RoleAggregate extends BaseAggregate {
  readonly name: RoleName;
  readonly permissions: readonly Permission[];
  readonly branchId: string | null;
  readonly departmentId: string | null;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    name: RoleName;
    permissions: readonly Permission[];
    branchId?: string | null;
    departmentId?: string | null;
  }) {
    super(props);
    this.name = props.name;
    this.permissions = [...props.permissions];
    this.branchId = props.branchId ?? null;
    this.departmentId = props.departmentId ?? null;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    name: RoleName;
    permissions: readonly Permission[];
    branchId?: string | null;
    departmentId?: string | null;
  }): RoleAggregate {
    return new RoleAggregate(props);
  }

  hasPermission(permission: Permission): boolean {
    return this.permissions.some((p) => p.equals(permission));
  }
}
