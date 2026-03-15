import type { UserAggregate } from '../aggregates/user.aggregate';

/**
 * User repository port.
 * Architectural exception to REGRA M1: User is a global entity (no tenantId).
 */
export interface IUserRepository {
  findByEmail(email: string): Promise<UserAggregate | null>;
  findById(id: string): Promise<UserAggregate | null>;
  findAll(): Promise<UserAggregate[]>;
  save(user: UserAggregate): Promise<void>;
}
