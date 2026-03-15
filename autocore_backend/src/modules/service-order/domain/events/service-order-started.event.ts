import type { DomainEvent } from '../../../../shared/domain/domain-event';

/**
 * Evento puro (REGRA E1). Publicado quando OS passa para IN_PROGRESS.
 */
export interface ServiceOrderStartedEvent extends DomainEvent {
  readonly type: 'ServiceOrderStarted';
  readonly serviceOrderId: string;
  readonly clientId: string;
}
