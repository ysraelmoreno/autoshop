import { Injectable } from '@nestjs/common';
import { Permission } from '../../domain/value-objects/permission.vo';
import { RoleAggregate } from '../../domain/aggregates/role.aggregate';
import type { IRoleRepository } from '../../domain/repositories/role.repository.interface';
import { randomUUID } from 'node:crypto';

const DEFAULT_STAFF_PERMISSIONS: Permission[] = [
  Permission.create('service-order', 'read'),
  Permission.create('service-order', 'create'),
  Permission.create('clients', 'read'),
  Permission.create('inventory', 'read'),
];

@Injectable()
export class InMemoryRoleRepository implements IRoleRepository {
  private readonly store = new Map<string, RoleAggregate>();

  private key(tenantId: string, id: string): string {
    return `${tenantId}:${id}`;
  }

  async findById(tenantId: string, id: string): Promise<RoleAggregate | null> {
    return await Promise.resolve(
      this.store.get(this.key(tenantId, id)) ?? null,
    );
  }

  async findByName(
    tenantId: string,
    name: string,
  ): Promise<RoleAggregate | null> {
    for (const r of this.store.values()) {
      if (r.tenantId === tenantId && r.name === name) return r;
    }
    if (name === 'STAFF') {
      const staff = RoleAggregate.create({
        id: randomUUID(),
        tenantId,
        version: 1,
        name: 'STAFF',
        permissions: DEFAULT_STAFF_PERMISSIONS,
      });
      this.store.set(this.key(tenantId, staff.id), staff);
      return await Promise.resolve(staff);
    }
    return await Promise.resolve(null);
  }

  async findAllByTenant(tenantId: string): Promise<RoleAggregate[]> {
    const results: RoleAggregate[] = [];
    for (const r of this.store.values()) {
      if (r.tenantId === tenantId) results.push(r);
    }
    return await Promise.resolve(results);
  }

  async delete(tenantId: string, id: string): Promise<void> {
    this.store.delete(this.key(tenantId, id));
    await Promise.resolve();
  }

  async save(tenantId: string, role: RoleAggregate): Promise<void> {
    this.store.set(this.key(tenantId, role.id), role);
    await Promise.resolve();
  }
}
