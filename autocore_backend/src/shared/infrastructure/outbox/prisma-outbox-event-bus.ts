import { Injectable } from '@nestjs/common';
import type { DomainEvent } from '../../domain/domain-event';
import type {
  EventHandler,
  IEventBus,
} from '../../application/ports/event-bus.interface';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '@prisma/client';

/**
 * US-016: Outbox-backed event bus.
 * publish() writes to the outbox table (for events not tied to an aggregate transaction).
 * dispatch() delivers to in-process handlers (called by OutboxProcessor).
 * Repositories use writeToOutbox() within their own $transaction for atomicity.
 */
@Injectable()
export class PrismaOutboxEventBus implements IEventBus {
  private readonly handlers = new Map<string, EventHandler[]>();

  constructor(private readonly prisma: PrismaService) {}

  async publish(event: DomainEvent): Promise<void> {
    await this.prisma.outboxEvent.create({
      data: toOutboxRow(event),
    });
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

  /**
   * Write domain events to outbox within an existing Prisma transaction.
   * Called by repositories to ensure aggregate + events are atomic.
   */
  static async writeToOutbox(
    tx: Prisma.TransactionClient,
    events: readonly DomainEvent[],
  ): Promise<void> {
    if (events.length === 0) return;
    for (const event of events) {
      await tx.outboxEvent.create({ data: toOutboxRow(event) });
    }
  }
}

function toOutboxRow(event: DomainEvent) {
  return {
    id: event.eventId,
    tenantId: event.tenantId,
    type: event.type,
    aggregateId: event.aggregateId,
    payload: event as unknown as Prisma.InputJsonValue,
    occurredAt: event.occurredAt,
  };
}
