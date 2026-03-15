import type { DomainEvent } from '../../domain/domain-event';

/**
 * Port for publishing and subscribing to domain events.
 * US-016: publish() persists to outbox; dispatch() delivers to handlers.
 */
export const EVENT_BUS = Symbol('EVENT_BUS');

export type EventHandler = (event: DomainEvent) => Promise<void>;

export interface IEventBus {
  /** Persist event (outbox) for guaranteed delivery. */
  publish(event: DomainEvent): Promise<void>;
  /** Register an in-process handler for an event type. */
  subscribe(eventType: string, handler: EventHandler): void;
  /** Deliver event to registered handlers (called by OutboxProcessor). */
  dispatch(event: DomainEvent): Promise<void>;
}
