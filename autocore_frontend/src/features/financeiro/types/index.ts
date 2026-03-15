export const ENTRY_TYPES = ["REVENUE", "EXPENSE"] as const;
export type EntryType = (typeof ENTRY_TYPES)[number];

export const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  REVENUE: "Receita",
  EXPENSE: "Despesa",
};

export const ENTRY_STATUSES = [
  "PENDING",
  "PAID",
  "OVERDUE",
  "CANCELLED",
] as const;
export type EntryStatus = (typeof ENTRY_STATUSES)[number];

export const ENTRY_STATUS_LABELS: Record<EntryStatus, string> = {
  PENDING: "Pendente",
  PAID: "Pago",
  OVERDUE: "Atrasado",
  CANCELLED: "Cancelado",
};

export const PAYMENT_METHODS = [
  "CASH",
  "PIX",
  "CREDIT_CARD",
  "DEBIT_CARD",
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: "Dinheiro",
  PIX: "PIX",
  CREDIT_CARD: "Cartão de Crédito",
  DEBIT_CARD: "Cartão de Débito",
};

export const REVENUE_CATEGORIES = [
  "SERVICE",
  "PARTS_SALE",
  "OTHER_REVENUE",
] as const;

export const EXPENSE_CATEGORIES = [
  "PARTS_PURCHASE",
  "RENT",
  "SALARY",
  "UTILITIES",
  "SUPPLIER",
  "MAINTENANCE",
  "OTHER_EXPENSE",
] as const;

export const ALL_CATEGORIES = [
  ...REVENUE_CATEGORIES,
  ...EXPENSE_CATEGORIES,
] as const;

export type EntryCategory = (typeof ALL_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<EntryCategory, string> = {
  SERVICE: "Serviços",
  PARTS_SALE: "Venda de Peças",
  OTHER_REVENUE: "Outras Receitas",
  PARTS_PURCHASE: "Compra de Peças",
  RENT: "Aluguel",
  SALARY: "Salários",
  UTILITIES: "Utilidades",
  SUPPLIER: "Fornecedores",
  MAINTENANCE: "Manutenção",
  OTHER_EXPENSE: "Outras Despesas",
};

export interface FinancialEntrySummary {
  id: string;
  type: EntryType;
  category: EntryCategory;
  description: string;
  amount: number;
  paymentMethod: PaymentMethod | null;
  status: EntryStatus;
  dueDate: string;
  paidAt: string | null;
  serviceOrderId: string | null;
  departmentId: string | null;
  branchId: string | null;
  notes: string | null;
  createdAt: string;
  version: number;
}

export interface CreateFinancialEntryDto {
  type: string;
  category: string;
  description: string;
  amount: number;
  dueDate: string;
  serviceOrderId?: string | null;
  departmentId?: string | null;
  branchId?: string | null;
  notes?: string | null;
}

export interface CashFlowDataPoint {
  date: string;
  revenue: number;
  expense: number;
}

export interface CashFlowSummary {
  dataPoints: CashFlowDataPoint[];
  totalRevenue: number;
  totalExpenses: number;
}

export interface MonthlyBalance {
  totalRevenue: number;
  totalExpenses: number;
  profit: number;
  pendingReceivables: number;
  pendingPayables: number;
}
