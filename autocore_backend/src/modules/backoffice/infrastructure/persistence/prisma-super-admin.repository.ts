import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { ISuperAdminRepository } from '../../domain/repositories/super-admin.repository.interface';
import { SuperAdminAggregate } from '../../domain/aggregates/super-admin.aggregate';

@Injectable()
export class PrismaSuperAdminRepository implements ISuperAdminRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<SuperAdminAggregate | null> {
    const row = await this.prisma.superAdmin.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
    return row ? toAggregate(row) : null;
  }

  async findById(id: string): Promise<SuperAdminAggregate | null> {
    const row = await this.prisma.superAdmin.findUnique({ where: { id } });
    return row ? toAggregate(row) : null;
  }

  async save(admin: SuperAdminAggregate): Promise<void> {
    await this.prisma.superAdmin.upsert({
      where: { id: admin.id },
      create: {
        id: admin.id,
        email: admin.email.toLowerCase().trim(),
        passwordHash: admin.passwordHash,
      },
      update: {
        email: admin.email.toLowerCase().trim(),
        passwordHash: admin.passwordHash,
      },
    });
  }
}

function toAggregate(row: {
  id: string;
  email: string;
  passwordHash: string;
}): SuperAdminAggregate {
  return SuperAdminAggregate.create({
    id: row.id,
    email: row.email,
    passwordHash: row.passwordHash,
  });
}
