import type { DomainEvent } from '../../../../shared/domain/domain-event';

/**
 * Evento puro (REGRA E1). Publicado quando OS é cancelada.
 */
export interface ServiceOrderCancelledEvent extends DomainEvent {
  readonly type: 'ServiceOrderCancelled';
  readonly serviceOrderId: string;
  readonly clientId: string;
}
