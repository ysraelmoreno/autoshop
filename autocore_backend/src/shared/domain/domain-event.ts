/**
 * Domain event contract. Events are immutable payloads only.
 * REGRA E1: domain/events must not import EventBus, Broker, or Logger.
 * US-016: eventId enables idempotent processing via Outbox Pattern.
 */
export interface DomainEvent {
  readonly eventId: string;
  readonly occurredAt: Date;
  readonly aggregateId: string;
  readonly tenantId: string;
  readonly type: string;
}
