/**
 * Invite entity — represents a pending invitation for a user to join a tenant.
 * Not a full aggregate (no domain events / optimistic locking needed).
 */
export class InviteEntity {
  readonly id: string;
  readonly tenantId: string;
  readonly email: string;
  readonly roleName: string;
  readonly token: string;
  readonly expiresAt: Date;
  readonly acceptedAt: Date | null;
  readonly revokedAt: Date | null;
  readonly createdAt: Date;

  private constructor(props: InviteProps) {
    this.id = props.id;
    this.tenantId = props.tenantId;
    this.email = props.email;
    this.roleName = props.roleName;
    this.token = props.token;
    this.expiresAt = props.expiresAt;
    this.acceptedAt = props.acceptedAt;
    this.revokedAt = props.revokedAt;
    this.createdAt = props.createdAt;
  }

  static create(props: InviteProps): InviteEntity {
    if (!props.email.trim()) throw new Error('Invite email is required');
    return new InviteEntity(props);
  }

  get isPending(): boolean {
    return !this.acceptedAt && !this.revokedAt && this.expiresAt > new Date();
  }

  get isExpired(): boolean {
    return !this.acceptedAt && !this.revokedAt && this.expiresAt <= new Date();
  }

  get isAccepted(): boolean {
    return this.acceptedAt !== null;
  }

  get isRevoked(): boolean {
    return this.revokedAt !== null;
  }
}

interface InviteProps {
  id: string;
  tenantId: string;
  email: string;
  roleName: string;
  token: string;
  expiresAt: Date;
  acceptedAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
}
