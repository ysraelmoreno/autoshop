export const FUEL_LEVELS = [
  'EMPTY',
  'QUARTER',
  'HALF',
  'THREE_QUARTER',
  'FULL',
] as const;

export type FuelLevelValue = (typeof FUEL_LEVELS)[number];

export function isFuelLevel(s: string): s is FuelLevelValue {
  return FUEL_LEVELS.includes(s as FuelLevelValue);
}

export function validateFuelLevel(s: string | null | undefined): FuelLevelValue | null {
  if (s == null) return null;
  if (!isFuelLevel(s)) {
    throw new Error(`Invalid fuel level: ${s}`);
  }
  return s;
}
