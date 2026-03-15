import type { EntryTypeValue } from '../../domain/value-objects/entry-type.vo';
import type { EntryStatusValue } from '../../domain/value-objects/entry-status.vo';
import type { PaymentMethodValue } from '../../domain/value-objects/payment-method.vo';
import type { EntryCategoryValue } from '../../domain/value-objects/entry-category.vo';

export interface FinancialEntryResponseDto {
  id: string;
  type: EntryTypeValue;
  category: EntryCategoryValue;
  description: string;
  amount: number;
  paymentMethod: PaymentMethodValue | null;
  status: EntryStatusValue;
  dueDate: string;
  paidAt: string | null;
  serviceOrderId: string | null;
  departmentId: string | null;
  branchId: string | null;
  notes: string | null;
  createdAt: string;
  version: number;
}
