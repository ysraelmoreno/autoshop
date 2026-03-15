import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { FinancialEntryAggregate } from '../../domain/aggregates/financial-entry.aggregate';
import type {
  BalanceTotals,
  CashFlowRow,
  FinancialEntryListOptions,
  IFinancialEntryRepository,
} from '../../domain/repositories/financial-entry.repository.interface';
import type { EntryTypeValue } from '../../domain/value-objects/entry-type.vo';
import type { EntryStatusValue } from '../../domain/value-objects/entry-status.vo';
import type { PaymentMethodValue } from '../../domain/value-objects/payment-method.vo';
import type { EntryCategoryValue } from '../../domain/value-objects/entry-category.vo';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaFinancialEntryRepository
  implements IFinancialEntryRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async findById(
    tenantId: string,
    id: string,
  ): Promise<FinancialEntryAggregate | null> {
    const row = await this.prisma.financialEntry.findFirst({
      where: { id, tenantId },
    });
    return row ? toAggregate(row) : null;
  }

  async findByServiceOrderId(
    tenantId: string,
    serviceOrderId: string,
  ): Promise<FinancialEntryAggregate | null> {
    const row = await this.prisma.financialEntry.findFirst({
      where: { tenantId, serviceOrderId },
    });
    return row ? toAggregate(row) : null;
  }

  async list(
    tenantId: string,
    options?: FinancialEntryListOptions,
  ): Promise<FinancialEntryAggregate[]> {
    const where: Prisma.FinancialEntryWhereInput = { tenantId };
    if (options?.type) where.type = options.type;
    if (options?.status) where.status = options.status;
    if (options?.category) where.category = options.category;
    if (options?.departmentId) where.departmentId = options.departmentId;
    if (options?.dateFrom || options?.dateTo) {
      where.dueDate = {
        ...(options.dateFrom ? { gte: options.dateFrom } : {}),
        ...(options.dateTo ? { lt: options.dateTo } : {}),
      };
    }

    const rows = await this.prisma.financialEntry.findMany({
      where,
      orderBy: { dueDate: 'desc' },
      ...(options?.limit ? { take: options.limit } : {}),
    });
    return rows.map(toAggregate);
  }

  async save(
    tenantId: string,
    entry: FinancialEntryAggregate,
  ): Promise<void> {
    await this.prisma.financialEntry.upsert({
      where: { id: entry.id },
      create: {
        id: entry.id,
        tenantId,
        version: entry.version,
        type: entry.type,
        category: entry.category,
        description: entry.description,
        amount: entry.amount,
        paymentMethod: entry.paymentMethod,
        status: entry.status,
        dueDate: entry.dueDate,
        paidAt: entry.paidAt,
        serviceOrderId: entry.serviceOrderId,
        departmentId: entry.departmentId,
        branchId: entry.branchId,
        notes: entry.notes,
      },
      update: {
        version: entry.version,
        status: entry.status,
        paymentMethod: entry.paymentMethod,
        paidAt: entry.paidAt,
        notes: entry.notes,
      },
    });
  }

  async getCashFlow(
    tenantId: string,
    from: Date,
    to: Date,
  ): Promise<CashFlowRow[]> {
    const entries = await this.prisma.financialEntry.findMany({
      where: {
        tenantId,
        status: 'PAID',
        paidAt: { gte: from, lt: to },
      },
      select: { type: true, amount: true, paidAt: true },
      orderBy: { paidAt: 'asc' },
    });

    const map = new Map<string, { revenue: number; expense: number }>();
    for (const e of entries) {
      const dateKey = e.paidAt!.toISOString().slice(0, 10);
      const existing = map.get(dateKey) ?? { revenue: 0, expense: 0 };
      if (e.type === 'REVENUE') existing.revenue += e.amount;
      else existing.expense += e.amount;
      map.set(dateKey, existing);
    }

    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, { revenue, expense }]) => ({ date, revenue, expense }));
  }

  async getBalanceTotals(
    tenantId: string,
    from: Date,
    to: Date,
  ): Promise<BalanceTotals> {
    const entries = await this.prisma.financialEntry.findMany({
      where: {
        tenantId,
        status: { not: 'CANCELLED' },
        dueDate: { gte: from, lt: to },
      },
      select: { type: true, amount: true, status: true },
    });

    let totalRevenue = 0;
    let totalExpenses = 0;
    let pendingReceivables = 0;
    let pendingPayables = 0;

    for (const e of entries) {
      if (e.type === 'REVENUE') {
        if (e.status === 'PAID') totalRevenue += e.amount;
        if (e.status === 'PENDING' || e.status === 'OVERDUE')
          pendingReceivables += e.amount;
      } else {
        if (e.status === 'PAID') totalExpenses += e.amount;
        if (e.status === 'PENDING' || e.status === 'OVERDUE')
          pendingPayables += e.amount;
      }
    }

    return { totalRevenue, totalExpenses, pendingReceivables, pendingPayables };
  }
}

function toAggregate(row: {
  id: string;
  tenantId: string;
  version: number;
  type: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod: string | null;
  status: string;
  dueDate: Date;
  paidAt: Date | null;
  serviceOrderId: string | null;
  departmentId: string | null;
  branchId: string | null;
  notes: string | null;
  createdAt: Date;
}): FinancialEntryAggregate {
  return FinancialEntryAggregate.fromPersistence({
    id: row.id,
    tenantId: row.tenantId,
    version: row.version,
    type: row.type as EntryTypeValue,
    category: row.category as EntryCategoryValue,
    description: row.description,
    amount: row.amount,
    paymentMethod: row.paymentMethod as PaymentMethodValue | null,
    status: row.status as EntryStatusValue,
    dueDate: row.dueDate,
    paidAt: row.paidAt,
    serviceOrderId: row.serviceOrderId,
    departmentId: row.departmentId,
    branchId: row.branchId,
    notes: row.notes,
    createdAt: row.createdAt,
  });
}
