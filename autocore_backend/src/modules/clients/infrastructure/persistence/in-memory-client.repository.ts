import { Injectable } from '@nestjs/common';
import type { ClientAggregate } from '../../domain/aggregates/client.aggregate';
import type { IClientRepository } from '../../domain/repositories/client.repository.interface';

@Injectable()
export class InMemoryClientRepository implements IClientRepository {
  private readonly store = new Map<string, ClientAggregate>();

  private key(tenantId: string, id: string): string {
    return `${tenantId}:${id}`;
  }

  async findById(
    tenantId: string,
    id: string,
  ): Promise<ClientAggregate | null> {
    return await Promise.resolve(
      this.store.get(this.key(tenantId, id)) ?? null,
    );
  }

  async findByDocument(
    tenantId: string,
    documentValue: string,
  ): Promise<ClientAggregate | null> {
    const normalized = documentValue.replace(/\D/g, '');
    for (const c of this.store.values()) {
      if (c.tenantId === tenantId && c.document.toString() === normalized) {
        return await Promise.resolve(c);
      }
    }
    return await Promise.resolve(null);
  }

  async list(tenantId: string): Promise<ClientAggregate[]> {
    const list = [...this.store.values()].filter(
      (c) => c.tenantId === tenantId,
    );
    return await Promise.resolve(list);
  }

  async save(tenantId: string, client: ClientAggregate): Promise<void> {
    const existing = this.store.get(this.key(tenantId, client.id));
    if (existing && existing.version !== client.version - 1) {
      throw new Error('Optimistic locking: version conflict');
    }
    this.store.set(this.key(tenantId, client.id), client);
    await Promise.resolve();
  }

  async delete(tenantId: string, id: string): Promise<void> {
    this.store.delete(this.key(tenantId, id));
    await Promise.resolve();
  }
}
