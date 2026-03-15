import { Injectable } from '@nestjs/common';
import type { DomainEvent } from '../../domain/domain-event';
import type {
  EventHandler,
  IEventBus,
} from '../../application/ports/event-bus.interface';

/**
 * In-memory event bus for tests and local development.
 * Production uses PrismaOutboxEventBus (US-016).
 */
@Injectable()
export class InMemoryEventBus implements IEventBus {
  private readonly published: DomainEvent[] = [];
  private readonly handlers = new Map<string, EventHandler[]>();

  async publish(event: DomainEvent): Promise<void> {
    this.published.push(event);
    await Promise.resolve();
  }

  subscribe(eventType: string, handler: EventHandler): void {
    const list = this.handlers.get(eventType) ?? [];
    list.push(handler);
    this.handlers.set(eventType, list);
  }

  async dispatch(event: DomainEvent): Promise<void> {
    const list = this.handlers.get(event.type) ?? [];
    for (const handler of list) {
      await handler(event);
    }
  }

  getPublished(): readonly DomainEvent[] {
    return this.published;
  }
}
