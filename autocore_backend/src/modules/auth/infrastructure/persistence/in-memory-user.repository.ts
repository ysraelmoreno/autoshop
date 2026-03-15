import { Injectable } from '@nestjs/common';
import type { UserAggregate } from '../../domain/aggregates/user.aggregate';
import type { IUserRepository } from '../../domain/repositories/user.repository.interface';

@Injectable()
export class InMemoryUserRepository implements IUserRepository {
  private readonly store = new Map<string, UserAggregate>();

  async findByEmail(email: string): Promise<UserAggregate | null> {
    const normalized = email.toLowerCase().trim();
    for (const u of this.store.values()) {
      if (u.email.toLowerCase() === normalized) return u;
    }
    return await Promise.resolve(null);
  }

  async findById(id: string): Promise<UserAggregate | null> {
    return await Promise.resolve(this.store.get(id) ?? null);
  }

  async findAll(): Promise<UserAggregate[]> {
    return await Promise.resolve([...this.store.values()]);
  }

  async save(user: UserAggregate): Promise<void> {
    this.store.set(user.id, user);
    await Promise.resolve();
  }
}
