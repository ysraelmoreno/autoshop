import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { DomainEvent } from '../../../../shared/domain/domain-event';
import {
  EVENT_BUS,
  type IEventBus,
} from '../../../../shared/application/ports/event-bus.interface';
import type { InventoryItemAggregate } from '../../domain/aggregates/inventory-item.aggregate';
import type { IInventoryItemRepository } from '../../domain/repositories/inventory-item.repository.interface';
import type { InventoryReservationFailedEvent } from '../../domain/events/inventory-reservation-failed.event';
import type { InventoryReservedEvent } from '../../domain/events/inventory-reserved.event';
import { INVENTORY_ITEM_REPOSITORY } from '../../application/constants';

/** Shape of the event we consume (no import from service-order domain). */
interface ServiceOrderApprovedPayload extends DomainEvent {
  type: 'ServiceOrderApproved';
  serviceOrderId: string;
  items: readonly { inventoryItemId: string; quantity: number }[];
}

/**
 * US-011/016: Reserves inventory when a service order is approved.
 * Idempotency is based on eventId (outbox guarantees at-least-once delivery).
 */
@Injectable()
export class ReserveInventoryOnServiceOrderApprovedHandler implements OnModuleInit {
  private readonly processed = new Set<string>();

  constructor(
    @Inject(EVENT_BUS) private readonly eventBus: IEventBus,
    @Inject(INVENTORY_ITEM_REPOSITORY)
    private readonly repository: IInventoryItemRepository,
  ) {}

  onModuleInit(): void {
    this.eventBus.subscribe('ServiceOrderApproved', (event) =>
      this.handle(event),
    );
  }

  private async handle(event: DomainEvent): Promise<void> {
    if (event.type !== 'ServiceOrderApproved') return;
    const payload = event as ServiceOrderApprovedPayload;

    if (this.processed.has(payload.eventId)) return;

    if (payload.items.length === 0) {
      this.processed.add(payload.eventId);
      await this.publishReserved(payload);
      return;
    }

    const tenantId = payload.tenantId;
    const toSave: InventoryItemAggregate[] = [];

    try {
      for (const line of payload.items) {
        const item = await this.repository.findById(
          tenantId,
          line.inventoryItemId,
        );
        if (!item) {
          throw new Error(`Inventory item not found: ${line.inventoryItemId}`);
        }
        const reserved = item.reserve(line.quantity);
        toSave.push(reserved);
      }
      for (const item of toSave) {
        await this.repository.save(tenantId, item);
      }
      this.processed.add(payload.eventId);
      await this.publishReserved(payload);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      await this.publishFailed(payload, reason);
    }
  }

  private async publishReserved(
    payload: ServiceOrderApprovedPayload,
  ): Promise<void> {
    const event: InventoryReservedEvent = {
      eventId: randomUUID(),
      type: 'InventoryReserved',
      occurredAt: new Date(),
      aggregateId: payload.serviceOrderId,
      tenantId: payload.tenantId,
      serviceOrderId: payload.serviceOrderId,
    };
    await this.eventBus.publish(event);
  }

  private async publishFailed(
    payload: ServiceOrderApprovedPayload,
    reason: string,
  ): Promise<void> {
    const event: InventoryReservationFailedEvent = {
      eventId: randomUUID(),
      type: 'InventoryReservationFailed',
      occurredAt: new Date(),
      aggregateId: payload.serviceOrderId,
      tenantId: payload.tenantId,
      serviceOrderId: payload.serviceOrderId,
      reason,
    };
    await this.eventBus.publish(event);
  }
}
