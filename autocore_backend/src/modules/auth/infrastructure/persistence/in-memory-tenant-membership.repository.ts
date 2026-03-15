import { Injectable } from '@nestjs/common';
import type { TenantMembership } from '../../domain/entities/tenant-membership.entity';
import type { ITenantMembershipRepository } from '../../domain/repositories/tenant-membership.repository.interface';

@Injectable()
export class InMemoryTenantMembershipRepository
  implements ITenantMembershipRepository
{
  private readonly store = new Map<string, TenantMembership>();

  async findByUserAndTenant(
    userId: string,
    tenantId: string,
  ): Promise<TenantMembership | null> {
    for (const m of this.store.values()) {
      if (m.userId === userId && m.tenantId === tenantId) return m;
    }
    return await Promise.resolve(null);
  }

  async findAllByUser(userId: string): Promise<TenantMembership[]> {
    const result: TenantMembership[] = [];
    for (const m of this.store.values()) {
      if (m.userId === userId) result.push(m);
    }
    return await Promise.resolve(result);
  }

  async save(_tenantId: string, membership: TenantMembership): Promise<void> {
    this.store.set(membership.id, membership);
    await Promise.resolve();
  }
}
