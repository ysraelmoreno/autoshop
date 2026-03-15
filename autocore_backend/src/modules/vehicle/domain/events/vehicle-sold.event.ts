import type { DomainEvent } from '../../../../shared/domain/domain-event';

/**
 * US-015: Evento puro. Publicado quando veículo passa para SOLD.
 */
export interface VehicleSoldEvent extends DomainEvent {
  readonly type: 'VehicleSold';
  readonly vehicleId: string;
  readonly plate: string;
}
