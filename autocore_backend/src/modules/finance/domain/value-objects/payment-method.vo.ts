export const PAYMENT_METHODS = [
  'CASH',
  'PIX',
  'CREDIT_CARD',
  'DEBIT_CARD',
] as const;
export type PaymentMethodValue = (typeof PAYMENT_METHODS)[number];

export function isValidPaymentMethod(s: string): s is PaymentMethodValue {
  return PAYMENT_METHODS.includes(s as PaymentMethodValue);
}
