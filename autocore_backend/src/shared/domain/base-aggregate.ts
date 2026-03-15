import type { DomainEvent } from './domain-event';

/**
 * Base class for all Aggregate Roots.
 * REGRA C1: Aggregate Root must have version for optimistic concurrency.
 * REGRA M2: Every persisted entity must have tenantId.
 * US-016: domainEvents collection for Outbox Pattern — state transitions
 * add events, repository persists them atomically with the aggregate.
 */
export abstract class BaseAggregate {
  readonly id: string;
  readonly tenantId: string;
  version: number;

  private _domainEvents: DomainEvent[] = [];

  protected constructor(props: {
    id: string;
    tenantId: string;
    version: number;
  }) {
    this.id = props.id;
    this.tenantId = props.tenantId;
    this.version = props.version;
  }

  get domainEvents(): readonly DomainEvent[] {
    return this._domainEvents;
  }

  protected addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }

  clearDomainEvents(): void {
    this._domainEvents = [];
  }
}
