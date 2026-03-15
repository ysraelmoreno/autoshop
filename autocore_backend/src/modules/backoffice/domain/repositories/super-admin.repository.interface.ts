import type { SuperAdminAggregate } from '../aggregates/super-admin.aggregate';

export interface ISuperAdminRepository {
  findByEmail(email: string): Promise<SuperAdminAggregate | null>;
  findById(id: string): Promise<SuperAdminAggregate | null>;
  save(admin: SuperAdminAggregate): Promise<void>;
}
