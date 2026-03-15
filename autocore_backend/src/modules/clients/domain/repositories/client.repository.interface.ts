import type { ClientAggregate } from '../aggregates/client.aggregate';

/**
 * Repository port. REGRA M1: tenantId em todos os métodos.
 */
export interface IClientRepository {
  findById(tenantId: string, id: string): Promise<ClientAggregate | null>;
  findByDocument(
    tenantId: string,
    documentValue: string,
  ): Promise<ClientAggregate | null>;
  list(tenantId: string): Promise<ClientAggregate[]>;
  save(tenantId: string, client: ClientAggregate): Promise<void>;
  delete(tenantId: string, id: string): Promise<void>;
}
