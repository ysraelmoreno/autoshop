import { BaseAggregate } from '../../../../shared/domain/base-aggregate';

/**
 * US-013: Audit entry aggregate. Append-only; persisted via event (never coupled to main aggregates).
 */
export class AuditEntryAggregate extends BaseAggregate {
  readonly occurredAt: Date;
  readonly action: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly payload: Record<string, unknown> | null;
  readonly userId: string | null;
  readonly correlationId: string | null;

  private constructor(props: {
    id: string;
    tenantId: string;
    version: number;
    occurredAt: Date;
    action: string;
    entityType: string;
    entityId: string;
    payload?: Record<string, unknown> | null;
    userId?: string | null;
    correlationId?: string | null;
  }) {
    super(props);
    this.occurredAt = props.occurredAt;
    this.action = props.action;
    this.entityType = props.entityType;
    this.entityId = props.entityId;
    this.payload = props.payload ?? null;
    this.userId = props.userId ?? null;
    this.correlationId = props.correlationId ?? null;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    occurredAt: Date;
    action: string;
    entityType: string;
    entityId: string;
    payload?: Record<string, unknown> | null;
    userId?: string | null;
    correlationId?: string | null;
  }): AuditEntryAggregate {
    return new AuditEntryAggregate(props);
  }
}
