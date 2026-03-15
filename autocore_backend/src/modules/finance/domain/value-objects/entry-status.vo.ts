export const ENTRY_STATUSES = [
  'PENDING',
  'PAID',
  'OVERDUE',
  'CANCELLED',
] as const;
export type EntryStatusValue = (typeof ENTRY_STATUSES)[number];

export function isValidEntryStatus(s: string): s is EntryStatusValue {
  return ENTRY_STATUSES.includes(s as EntryStatusValue);
}

const ALLOWED_TRANSITIONS: Record<EntryStatusValue, EntryStatusValue[]> = {
  PENDING: ['PAID', 'OVERDUE', 'CANCELLED'],
  OVERDUE: ['PAID', 'CANCELLED'],
  PAID: [],
  CANCELLED: [],
};

export function canTransitionEntry(
  from: EntryStatusValue,
  to: EntryStatusValue,
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}
