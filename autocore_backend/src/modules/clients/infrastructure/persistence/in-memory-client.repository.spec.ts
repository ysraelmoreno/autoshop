import { Document } from '../../domain/value-objects/document.vo';
import { ClientAggregate } from '../../domain/aggregates/client.aggregate';
import { InMemoryClientRepository } from './in-memory-client.repository';

describe('InMemoryClientRepository (optimistic locking)', () => {
  const tenantId = 'tenant-1';
  const repo = new InMemoryClientRepository();

  const client = ClientAggregate.create({
    id: 'client-1',
    tenantId,
    version: 1,
    document: Document.create('12345678901', 'CPF'),
    name: 'João',
    type: 'PF',
  });

  beforeEach(async () => {
    await repo.save(tenantId, client);
  });

  afterEach(async () => {
    await repo.delete(tenantId, client.id);
  });

  it('saves and finds by id', async () => {
    const found = await repo.findById(tenantId, client.id);
    expect(found).not.toBeNull();
    expect(found?.name).toBe('João');
  });

  it('throws on version conflict (optimistic locking)', async () => {
    const updatedV2 = ClientAggregate.create({
      id: client.id,
      tenantId: client.tenantId,
      version: 2,
      document: client.document,
      name: 'João Updated',
      type: client.type,
    });
    await repo.save(tenantId, updatedV2);

    const staleUpdate = ClientAggregate.create({
      id: client.id,
      tenantId: client.tenantId,
      version: 2,
      document: client.document,
      name: 'Stale',
      type: client.type,
    });
    await expect(repo.save(tenantId, staleUpdate)).rejects.toThrow(
      'Optimistic locking: version conflict',
    );
  });
});
