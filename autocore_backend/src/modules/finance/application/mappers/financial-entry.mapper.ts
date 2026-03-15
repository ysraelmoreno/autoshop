import type { FinancialEntryAggregate } from '../../domain/aggregates/financial-entry.aggregate';
import type { FinancialEntryResponseDto } from '../dto/financial-entry-response.dto';

export function toFinancialEntryResponse(
  entry: FinancialEntryAggregate,
): FinancialEntryResponseDto {
  return {
    id: entry.id,
    type: entry.type,
    category: entry.category,
    description: entry.description,
    amount: entry.amount,
    paymentMethod: entry.paymentMethod,
    status: entry.status,
    dueDate: entry.dueDate.toISOString(),
    paidAt: entry.paidAt?.toISOString() ?? null,
    serviceOrderId: entry.serviceOrderId,
    departmentId: entry.departmentId,
    branchId: entry.branchId,
    notes: entry.notes,
    createdAt: entry.createdAt.toISOString(),
    version: entry.version,
  };
}
