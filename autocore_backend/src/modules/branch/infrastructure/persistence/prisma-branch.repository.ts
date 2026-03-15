import { Injectable } from '@nestjs/common';
import { BranchAggregate } from '../../domain/aggregates/branch.aggregate';
import type { IBranchRepository } from '../../domain/repositories/branch.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaBranchRepository implements IBranchRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(tenantId: string, id: string): Promise<BranchAggregate | null> {
    const row = await this.prisma.branch.findFirst({ where: { id, tenantId } });
    return row ? toAggregate(row) : null;
  }

  async findByName(tenantId: string, name: string): Promise<BranchAggregate | null> {
    const row = await this.prisma.branch.findFirst({
      where: { tenantId, name: name.trim() },
    });
    return row ? toAggregate(row) : null;
  }

  async list(tenantId: string): Promise<BranchAggregate[]> {
    const rows = await this.prisma.branch.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
    return rows.map(toAggregate);
  }

  async save(tenantId: string, branch: BranchAggregate): Promise<void> {
    await this.prisma.branch.upsert({
      where: { id: branch.id },
      create: {
        id: branch.id,
        tenantId,
        version: branch.version,
        name: branch.name,
      },
      update: {
        version: branch.version,
        name: branch.name,
      },
    });
  }

  async delete(tenantId: string, id: string): Promise<void> {
    await this.prisma.branch.deleteMany({ where: { id, tenantId } });
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  name: string;
}): BranchAggregate {
  return BranchAggregate.fromPersistence(row);
}
