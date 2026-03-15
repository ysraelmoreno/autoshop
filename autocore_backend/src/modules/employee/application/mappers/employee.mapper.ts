import type { EmployeeAggregate } from '../../domain/aggregates/employee.aggregate';
import type { EmployeeResponseDto } from '../dto/employee-response.dto';

export function toEmployeeResponse(e: EmployeeAggregate): EmployeeResponseDto {
  return {
    id: e.id,
    userId: e.userId,
    displayName: e.displayName,
    position: e.position,
    specializations: [...e.specializations],
    branchId: e.branchId,
    departmentId: e.departmentId,
    isActive: e.isActive,
    version: e.version,
  };
}
