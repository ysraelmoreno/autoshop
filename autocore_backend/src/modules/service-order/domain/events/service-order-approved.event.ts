import type { DomainEvent } from '../../../../shared/domain/domain-event';

/** Item para reserva de estoque (peça vinculada ao inventário). */
export interface ServiceOrderApprovedItem {
  readonly inventoryItemId: string;
  readonly quantity: number;
}

/**
 * Evento puro (REGRA E1). Publicado quando OS passa para APPROVED.
 * items: peças a reservar (para handler de estoque).
 */
export interface ServiceOrderApprovedEvent extends DomainEvent {
  readonly type: 'ServiceOrderApproved';
  readonly serviceOrderId: string;
  readonly clientId: string;
  readonly items: readonly ServiceOrderApprovedItem[];
}
