export const SYSTEM_DEPARTMENT_TYPES = [
  'WORKSHOP',
  'SALES',
  'HR',
  'FINANCE',
  'PARTS',
] as const;

export type SystemDepartmentType = (typeof SYSTEM_DEPARTMENT_TYPES)[number];

export const ALL_DEPARTMENT_TYPES = [
  ...SYSTEM_DEPARTMENT_TYPES,
  'CUSTOM',
] as const;

export type DepartmentTypeValue = (typeof ALL_DEPARTMENT_TYPES)[number];

export function isValidDepartmentType(s: string): s is DepartmentTypeValue {
  return ALL_DEPARTMENT_TYPES.includes(s as DepartmentTypeValue);
}

export function isSystemType(s: string): s is SystemDepartmentType {
  return SYSTEM_DEPARTMENT_TYPES.includes(s as SystemDepartmentType);
}
