export const LEGAL_TYPES = [
  'MEI',
  'LTDA',
  'SA',
  'EIRELI',
  'SLU',
  'SIMPLES',
  'COOPERATIVA',
] as const;

export type LegalTypeValue = (typeof LEGAL_TYPES)[number];

export function isValidLegalType(value: string): value is LegalTypeValue {
  return LEGAL_TYPES.includes(value as LegalTypeValue);
}
