import type { DomainEvent } from '../../../../shared/domain/domain-event';

/**
 * Evento puro (REGRA E1). Publicado quando OS passa para DONE.
 */
export interface ServiceOrderCompletedEvent extends DomainEvent {
  readonly type: 'ServiceOrderCompleted';
  readonly serviceOrderId: string;
  readonly clientId: string;
}
