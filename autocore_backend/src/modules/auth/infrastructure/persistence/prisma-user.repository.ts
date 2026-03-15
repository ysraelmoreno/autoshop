import { Injectable } from '@nestjs/common';
import { UserAggregate } from '../../domain/aggregates/user.aggregate';
import type { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<UserAggregate | null> {
    const normalized = email.toLowerCase().trim();
    const row = await this.prisma.user.findUnique({
      where: { email: normalized },
    });
    return row ? toAggregate(row) : null;
  }

  async findById(id: string): Promise<UserAggregate | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? toAggregate(row) : null;
  }

  async findAll(): Promise<UserAggregate[]> {
    const rows = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toAggregate);
  }

  async save(user: UserAggregate): Promise<void> {
    await this.prisma.user.upsert({
      where: { id: user.id },
      create: {
        id: user.id,
        version: user.version,
        email: user.email.toLowerCase().trim(),
        passwordHash: user.passwordHash,
      },
      update: {
        version: user.version,
        email: user.email.toLowerCase().trim(),
        passwordHash: user.passwordHash,
      },
    });
  }
}

function toAggregate(row: {
  id: string;
  version: number;
  email: string;
  passwordHash: string;
}): UserAggregate {
  return UserAggregate.create({
    id: row.id,
    version: row.version,
    email: row.email,
    passwordHash: row.passwordHash,
  });
}
