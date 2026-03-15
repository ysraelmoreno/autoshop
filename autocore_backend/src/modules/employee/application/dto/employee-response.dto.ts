import type { EmployeePositionValue } from '../../domain/value-objects/employee-position.vo';

export interface EmployeeResponseDto {
  id: string;
  userId: string;
  displayName: string;
  position: EmployeePositionValue;
  specializations: string[];
  branchId: string | null;
  departmentId: string | null;
  isActive: boolean;
  version: number;
}
