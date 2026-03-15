import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { EmployeeAggregate } from '../../domain/aggregates/employee.aggregate';
import type {
  EmployeeListOptions,
  IEmployeeRepository,
} from '../../domain/repositories/employee.repository.interface';
import type { EmployeePositionValue } from '../../domain/value-objects/employee-position.vo';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaEmployeeRepository implements IEmployeeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(
    tenantId: string,
    id: string,
  ): Promise<EmployeeAggregate | null> {
    const row = await this.prisma.employee.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async findByUserId(
    tenantId: string,
    userId: string,
  ): Promise<EmployeeAggregate | null> {
    const row = await this.prisma.employee.findFirst({
      where: { tenantId, userId },
    });
    return row ? toAggregate(row) : null;
  }

  async listByTenant(
    tenantId: string,
    options?: EmployeeListOptions,
  ): Promise<EmployeeAggregate[]> {
    const where: Prisma.EmployeeWhereInput = { tenantId };
    if (options?.branchId) where.branchId = options.branchId;
    if (options?.departmentId) where.departmentId = options.departmentId;
    if (options?.isActive !== undefined) where.isActive = options.isActive;
    if (options?.position) where.position = options.position;

    const rows = await this.prisma.employee.findMany({
      where,
      orderBy: { displayName: 'asc' },
    });
    return rows.map(toAggregate);
  }

  async save(tenantId: string, employee: EmployeeAggregate): Promise<void> {
    const specializations = [
      ...employee.specializations,
    ] as Prisma.InputJsonValue;

    await this.prisma.employee.upsert({
      where: { id: employee.id },
      create: {
        id: employee.id,
        tenantId,
        version: employee.version,
        userId: employee.userId,
        displayName: employee.displayName,
        position: employee.position,
        specializations,
        branchId: employee.branchId,
        departmentId: employee.departmentId,
        isActive: employee.isActive,
      },
      update: {
        version: employee.version,
        displayName: employee.displayName,
        position: employee.position,
        specializations,
        branchId: employee.branchId,
        departmentId: employee.departmentId,
        isActive: employee.isActive,
      },
    });
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  userId: string;
  displayName: string;
  position: string;
  specializations: Prisma.JsonValue;
  branchId: string | null;
  departmentId: string | null;
  isActive: boolean;
}): EmployeeAggregate {
  return EmployeeAggregate.fromPersistence({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    userId: row.userId,
    displayName: row.displayName,
    position: row.position as EmployeePositionValue,
    specializations: (row.specializations as string[]) ?? [],
    branchId: row.branchId,
    departmentId: row.departmentId,
    isActive: row.isActive,
  });
}
