import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { AuditEntryAggregate } from '../../domain/aggregates/audit-entry.aggregate';
import type { IAuditEntryRepository } from '../../domain/repositories/audit-entry.repository.interface';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaAuditEntryRepository implements IAuditEntryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(tenantId: string, entry: AuditEntryAggregate): Promise<void> {
    await this.prisma.auditEntry.create({
      data: {
        id: entry.id,
        tenantId,
        version: entry.version,
        occurredAt: entry.occurredAt,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        payload: (entry.payload ?? undefined) as Prisma.InputJsonValue | undefined,
        userId: entry.userId ?? undefined,
        correlationId: entry.correlationId ?? undefined,
      },
    });
  }

  async list(
    tenantId: string,
    options?: { entityType?: string; entityId?: string; limit?: number },
  ): Promise<AuditEntryAggregate[]> {
    const where: { tenantId: string; entityType?: string; entityId?: string } =
      {
        tenantId,
      };
    if (options?.entityType) where.entityType = options.entityType;
    if (options?.entityId) where.entityId = options.entityId;
    const limit = options?.limit ?? 100;
    const rows = await this.prisma.auditEntry.findMany({
      where,
      orderBy: { occurredAt: 'desc' },
      take: limit,
    });
    return rows.map(toAggregate);
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  occurredAt: Date;
  action: string;
  entityType: string;
  entityId: string;
  payload: unknown;
  userId: string | null;
  correlationId: string | null;
}): AuditEntryAggregate {
  return AuditEntryAggregate.create({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    occurredAt: row.occurredAt,
    action: row.action,
    entityType: row.entityType,
    entityId: row.entityId,
    payload: (row.payload as Record<string, unknown>) ?? null,
    userId: row.userId ?? null,
    correlationId: row.correlationId ?? null,
  });
}
