import type { DomainEvent } from '../../../../shared/domain/domain-event';

/**
 * Published when stock reservation for a service order fails (US-011).
 */
export interface InventoryReservationFailedEvent extends DomainEvent {
  readonly type: 'InventoryReservationFailed';
  readonly serviceOrderId: string;
  readonly reason: string;
}
