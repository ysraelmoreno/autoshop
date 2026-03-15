import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DepartmentAggregate } from '../../domain/aggregates/department.aggregate';
import type {
  DepartmentListOptions,
  IDepartmentRepository,
} from '../../domain/repositories/department.repository.interface';
import type { DepartmentTypeValue } from '../../domain/value-objects/department-type.vo';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaDepartmentRepository implements IDepartmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(
    tenantId: string,
    id: string,
  ): Promise<DepartmentAggregate | null> {
    const row = await this.prisma.department.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async findByType(
    tenantId: string,
    type: string,
  ): Promise<DepartmentAggregate | null> {
    const row = await this.prisma.department.findFirst({
      where: { tenantId, type },
    });
    return row ? toAggregate(row) : null;
  }

  async listByTenant(
    tenantId: string,
    options?: DepartmentListOptions,
  ): Promise<DepartmentAggregate[]> {
    const where: Prisma.DepartmentWhereInput = { tenantId };
    if (options?.isActive !== undefined) where.isActive = options.isActive;
    if (options?.type) where.type = options.type;

    const rows = await this.prisma.department.findMany({
      where,
      orderBy: { name: 'asc' },
    });
    return rows.map(toAggregate);
  }

  async save(tenantId: string, department: DepartmentAggregate): Promise<void> {
    await this.prisma.department.upsert({
      where: { id: department.id },
      create: {
        id: department.id,
        tenantId,
        version: department.version,
        name: department.name,
        type: department.type,
        isActive: department.isActive,
      },
      update: {
        version: department.version,
        name: department.name,
        type: department.type,
        isActive: department.isActive,
      },
    });
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  name: string;
  type: string;
  isActive: boolean;
}): DepartmentAggregate {
  return DepartmentAggregate.fromPersistence({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    name: row.name,
    type: row.type as DepartmentTypeValue,
    isActive: row.isActive,
  });
}
