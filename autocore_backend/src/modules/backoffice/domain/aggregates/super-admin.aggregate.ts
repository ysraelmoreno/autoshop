/**
 * SuperAdmin identity — cross-tenant admin, completely isolated from the
 * tenant-scoped User/Role system. No tenantId, no version (not a business
 * aggregate, just an identity entity).
 */
export class SuperAdminAggregate {
  readonly id: string;
  readonly email: string;
  readonly passwordHash: string;

  private constructor(props: {
    id: string;
    email: string;
    passwordHash: string;
  }) {
    this.id = props.id;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
  }

  static create(props: {
    id: string;
    email: string;
    passwordHash: string;
  }): SuperAdminAggregate {
    if (!props.email.trim()) throw new Error('SuperAdmin email is required');
    return new SuperAdminAggregate(props);
  }
}
