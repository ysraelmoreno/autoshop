/**
 * User aggregate root — GLOBAL entity (no tenantId).
 *
 * Architectural exception to REGRA M2: User exists globally and is associated
 * with tenants via TenantMembership. This enables a single identity across
 * multiple tenants (workspaces).
 *
 * Domain is independent of JWT; only identity and credentials.
 */
export class UserAggregate {
  readonly id: string;
  readonly email: string;
  readonly passwordHash: string;
  version: number;

  private constructor(props: {
    id: string;
    version: number;
    email: string;
    passwordHash: string;
  }) {
    this.id = props.id;
    this.version = props.version;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
  }

  static create(props: {
    id: string;
    version: number;
    email: string;
    passwordHash: string;
  }): UserAggregate {
    return new UserAggregate(props);
  }
}
