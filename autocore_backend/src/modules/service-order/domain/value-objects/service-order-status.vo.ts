/**
 * Status da OS.
 * State machine:
 *   DRAFT → APPROVED | CANCELLED
 *   APPROVED → IN_PROGRESS | CANCELLED
 *   IN_PROGRESS → DONE | CANCELLED
 *   DONE → (terminal)
 *   CANCELLED → (terminal)
 */
export const SERVICE_ORDER_STATUSES = [
  'DRAFT',
  'APPROVED',
  'IN_PROGRESS',
  'DONE',
  'CANCELLED',
] as const;
export type ServiceOrderStatusValue = (typeof SERVICE_ORDER_STATUSES)[number];

export function isServiceOrderStatus(s: string): s is ServiceOrderStatusValue {
  return SERVICE_ORDER_STATUSES.includes(s as ServiceOrderStatusValue);
}

const TRANSITIONS: Record<ServiceOrderStatusValue, ServiceOrderStatusValue[]> =
  {
    DRAFT: ['APPROVED', 'CANCELLED'],
    APPROVED: ['IN_PROGRESS', 'CANCELLED'],
    IN_PROGRESS: ['DONE', 'CANCELLED'],
    DONE: [],
    CANCELLED: [],
  };

export function canTransition(
  from: ServiceOrderStatusValue,
  to: ServiceOrderStatusValue,
): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}
