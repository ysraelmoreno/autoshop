import type { DomainEvent } from '../../../../shared/domain/domain-event';

/**
 * Published when stock reservation for a service order succeeds (US-011).
 */
export interface InventoryReservedEvent extends DomainEvent {
  readonly type: 'InventoryReserved';
  readonly serviceOrderId: string;
}
