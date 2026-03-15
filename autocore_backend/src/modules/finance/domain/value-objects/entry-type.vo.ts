export const ENTRY_TYPES = ['REVENUE', 'EXPENSE'] as const;
export type EntryTypeValue = (typeof ENTRY_TYPES)[number];

export function isValidEntryType(s: string): s is EntryTypeValue {
  return ENTRY_TYPES.includes(s as EntryTypeValue);
}
