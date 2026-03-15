export const EMPLOYEE_POSITIONS = [
  'MECHANIC',
  'ELECTRICIAN',
  'BODY_SHOP',
  'PAINTER',
  'DIAGNOSTICIAN',
  'ATTENDANT',
  'MANAGER',
] as const;

export type EmployeePositionValue = (typeof EMPLOYEE_POSITIONS)[number];

export function isValidPosition(value: string): value is EmployeePositionValue {
  return (EMPLOYEE_POSITIONS as readonly string[]).includes(value);
}
