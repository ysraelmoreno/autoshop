/**
 * US-014/015: Vehicle status. Constraint: SOLD cannot transition back to AVAILABLE.
 */
export const VEHICLE_STATUSES = ['AVAILABLE', 'RESERVED', 'SOLD'] as const;
export type VehicleStatusValue = (typeof VEHICLE_STATUSES)[number];

export function isVehicleStatus(s: string): s is VehicleStatusValue {
  return VEHICLE_STATUSES.includes(s as VehicleStatusValue);
}

const TRANSITIONS: Record<VehicleStatusValue, VehicleStatusValue[]> = {
  AVAILABLE: ['RESERVED', 'SOLD'],
  RESERVED: ['AVAILABLE', 'SOLD'],
  SOLD: [], // US-015: no transition from SOLD
};

export function canTransition(
  from: VehicleStatusValue,
  to: VehicleStatusValue,
): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}
