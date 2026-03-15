import { BaseAggregate } from '../../../../shared/domain/base-aggregate';
import {
  isValidEntryType,
  type EntryTypeValue,
} from '../value-objects/entry-type.vo';
import {
  canTransitionEntry,
  type EntryStatusValue,
} from '../value-objects/entry-status.vo';
import {
  isValidCategory,
  isRevenueCategory,
  isExpenseCategory,
  type EntryCategoryValue,
} from '../value-objects/entry-category.vo';
import {
  isValidPaymentMethod,
  type PaymentMethodValue,
} from '../value-objects/payment-method.vo';

interface FinancialEntryProps {
  id: string;
  tenantId: string;
  version: number;
  type: EntryTypeValue;
  category: EntryCategoryValue;
  description: string;
  amount: number;
  paymentMethod: PaymentMethodValue | null;
  status: EntryStatusValue;
  dueDate: Date;
  paidAt: Date | null;
  serviceOrderId: string | null;
  departmentId: string | null;
  branchId: string | null;
  notes: string | null;
  createdAt: Date;
}

export class FinancialEntryAggregate extends BaseAggregate {
  readonly type: EntryTypeValue;
  readonly category: EntryCategoryValue;
  readonly description: string;
  readonly amount: number;
  readonly paymentMethod: PaymentMethodValue | null;
  readonly status: EntryStatusValue;
  readonly dueDate: Date;
  readonly paidAt: Date | null;
  readonly serviceOrderId: string | null;
  readonly departmentId: string | null;
  readonly branchId: string | null;
  readonly notes: string | null;
  readonly createdAt: Date;

  private constructor(props: FinancialEntryProps) {
    super(props);
    this.type = props.type;
    this.category = props.category;
    this.description = props.description;
    this.amount = props.amount;
    this.paymentMethod = props.paymentMethod;
    this.status = props.status;
    this.dueDate = props.dueDate;
    this.paidAt = props.paidAt;
    this.serviceOrderId = props.serviceOrderId;
    this.departmentId = props.departmentId;
    this.branchId = props.branchId;
    this.notes = props.notes;
    this.createdAt = props.createdAt;
  }

  static create(props: {
    id: string;
    tenantId: string;
    version: number;
    type: string;
    category: string;
    description: string;
    amount: number;
    dueDate: Date;
    serviceOrderId?: string | null;
    departmentId?: string | null;
    branchId?: string | null;
    notes?: string | null;
  }): FinancialEntryAggregate {
    if (!isValidEntryType(props.type)) {
      throw new Error(`Invalid entry type: ${props.type}`);
    }
    if (!isValidCategory(props.category)) {
      throw new Error(`Invalid category: ${props.category}`);
    }
    if (props.type === 'REVENUE' && !isRevenueCategory(props.category)) {
      throw new Error(
        `Category ${props.category} is not a revenue category`,
      );
    }
    if (props.type === 'EXPENSE' && !isExpenseCategory(props.category)) {
      throw new Error(
        `Category ${props.category} is not an expense category`,
      );
    }
    if (props.amount <= 0) {
      throw new Error('Amount must be positive');
    }
    if (!props.description.trim()) {
      throw new Error('Description is required');
    }

    return new FinancialEntryAggregate({
      ...props,
      type: props.type,
      category: props.category as EntryCategoryValue,
      paymentMethod: null,
      status: 'PENDING',
      paidAt: null,
      serviceOrderId: props.serviceOrderId ?? null,
      departmentId: props.departmentId ?? null,
      branchId: props.branchId ?? null,
      notes: props.notes ?? null,
      createdAt: new Date(),
    });
  }

  static fromPersistence(props: FinancialEntryProps): FinancialEntryAggregate {
    return new FinancialEntryAggregate(props);
  }

  markAsPaid(
    paymentMethod: string,
    paidAt?: Date,
  ): FinancialEntryAggregate {
    if (!canTransitionEntry(this.status, 'PAID')) {
      throw new Error(
        `Cannot mark as paid from status ${this.status}`,
      );
    }
    if (!isValidPaymentMethod(paymentMethod)) {
      throw new Error(`Invalid payment method: ${paymentMethod}`);
    }
    return new FinancialEntryAggregate({
      ...this.toProps(),
      version: this.version + 1,
      status: 'PAID',
      paymentMethod,
      paidAt: paidAt ?? new Date(),
    });
  }

  markAsOverdue(): FinancialEntryAggregate {
    if (!canTransitionEntry(this.status, 'OVERDUE')) {
      throw new Error(
        `Cannot mark as overdue from status ${this.status}`,
      );
    }
    return new FinancialEntryAggregate({
      ...this.toProps(),
      version: this.version + 1,
      status: 'OVERDUE',
    });
  }

  cancel(): FinancialEntryAggregate {
    if (!canTransitionEntry(this.status, 'CANCELLED')) {
      throw new Error(
        `Cannot cancel from status ${this.status}`,
      );
    }
    return new FinancialEntryAggregate({
      ...this.toProps(),
      version: this.version + 1,
      status: 'CANCELLED',
    });
  }

  private toProps(): FinancialEntryProps {
    return {
      id: this.id,
      tenantId: this.tenantId,
      version: this.version,
      type: this.type,
      category: this.category,
      description: this.description,
      amount: this.amount,
      paymentMethod: this.paymentMethod,
      status: this.status,
      dueDate: this.dueDate,
      paidAt: this.paidAt,
      serviceOrderId: this.serviceOrderId,
      departmentId: this.departmentId,
      branchId: this.branchId,
      notes: this.notes,
      createdAt: this.createdAt,
    };
  }
}
