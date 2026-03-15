import type { DepartmentTypeValue } from '../../domain/value-objects/department-type.vo';

export interface DepartmentResponseDto {
  id: string;
  name: string;
  type: DepartmentTypeValue;
  isActive: boolean;
  version: number;
}
