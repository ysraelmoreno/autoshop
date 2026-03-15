import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { DomainEvent } from '../../../../shared/domain/domain-event';
import {
  EVENT_BUS,
  type IEventBus,
} from '../../../../shared/application/ports/event-bus.interface';
import { AuditEntryAggregate } from '../../domain/aggregates/audit-entry.aggregate';
import type { IAuditEntryRepository } from '../../domain/repositories/audit-entry.repository.interface';
import { AUDIT_ENTRY_REPOSITORY } from '../../application/constants';
import { randomUUID } from 'node:crypto';

const AUDITED_EVENT_TYPES = new Set([
  'ServiceOrderApproved',
  'ServiceOrderCancelled',
  'InventoryReserved',
  'InventoryReservationFailed',
  'VehicleSold',
]);

/**
 * US-013/016: Persiste auditoria via evento. Nunca acopla audit no aggregate principal.
 * Idempotency via eventId (outbox may deliver at-least-once).
 */
@Injectable()
export class AuditDomainEventsHandler implements OnModuleInit {
  private readonly processed = new Set<string>();

  constructor(
    @Inject(EVENT_BUS) private readonly eventBus: IEventBus,
    @Inject(AUDIT_ENTRY_REPOSITORY)
    private readonly repository: IAuditEntryRepository,
  ) {}

  onModuleInit(): void {
    for (const eventType of AUDITED_EVENT_TYPES) {
      this.eventBus.subscribe(eventType, (event) => this.handle(event));
    }
  }

  private async handle(event: DomainEvent): Promise<void> {
    if (this.processed.has(event.eventId)) return;

    const { entityType, action } = parseEventType(event.type);
    const payload = eventPayload(event);
    const entry = AuditEntryAggregate.create({
      id: randomUUID(),
      tenantId: event.tenantId,
      version: 1,
      occurredAt: event.occurredAt,
      action,
      entityType,
      entityId: event.aggregateId,
      payload: Object.keys(payload).length > 0 ? payload : null,
      userId: null,
      correlationId: null,
    });
    await this.repository.save(event.tenantId, entry);
    this.processed.add(event.eventId);
  }
}

function parseEventType(type: string): { entityType: string; action: string } {
  const parts = type.split(/(?=[A-Z])/);
  if (parts.length < 2) return { entityType: type, action: type };
  const action = parts.pop() ?? type;
  const entityType = parts.join('');
  return { entityType, action };
}

function eventPayload(event: DomainEvent): Record<string, unknown> {
  const base: (keyof DomainEvent)[] = [
    'eventId',
    'occurredAt',
    'aggregateId',
    'tenantId',
    'type',
  ];
  const payload: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(event)) {
    if (!base.includes(k as keyof DomainEvent) && v !== undefined) {
      payload[k] = v;
    }
  }
  return payload;
}
