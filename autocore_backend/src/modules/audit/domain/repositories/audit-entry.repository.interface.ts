import type { AuditEntryAggregate } from '../aggregates/audit-entry.aggregate';

/**
 * Append-only audit log. REGRA M1: tenantId in all methods.
 */
export interface IAuditEntryRepository {
  save(tenantId: string, entry: AuditEntryAggregate): Promise<void>;
  list(
    tenantId: string,
    options?: { entityType?: string; entityId?: string; limit?: number },
  ): Promise<AuditEntryAggregate[]>;
}
