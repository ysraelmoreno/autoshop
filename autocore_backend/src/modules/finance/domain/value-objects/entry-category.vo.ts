export const REVENUE_CATEGORIES = [
  'SERVICE',
  'PARTS_SALE',
  'OTHER_REVENUE',
] as const;

export const EXPENSE_CATEGORIES = [
  'PARTS_PURCHASE',
  'RENT',
  'SALARY',
  'UTILITIES',
  'SUPPLIER',
  'MAINTENANCE',
  'OTHER_EXPENSE',
] as const;

export const ALL_CATEGORIES = [
  ...REVENUE_CATEGORIES,
  ...EXPENSE_CATEGORIES,
] as const;

export type RevenueCategoryValue = (typeof REVENUE_CATEGORIES)[number];
export type ExpenseCategoryValue = (typeof EXPENSE_CATEGORIES)[number];
export type EntryCategoryValue = (typeof ALL_CATEGORIES)[number];

export function isValidCategory(s: string): s is EntryCategoryValue {
  return ALL_CATEGORIES.includes(s as EntryCategoryValue);
}

export function isRevenueCategory(
  s: string,
): s is RevenueCategoryValue {
  return REVENUE_CATEGORIES.includes(s as RevenueCategoryValue);
}

export function isExpenseCategory(
  s: string,
): s is ExpenseCategoryValue {
  return EXPENSE_CATEGORIES.includes(s as ExpenseCategoryValue);
}
