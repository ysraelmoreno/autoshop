import type { DepartmentAggregate } from '../../domain/aggregates/department.aggregate';
import type { DepartmentResponseDto } from '../dto/department-response.dto';

export function toDepartmentResponse(
  dept: DepartmentAggregate,
): DepartmentResponseDto {
  return {
    id: dept.id,
    name: dept.name,
    type: dept.type,
    isActive: dept.isActive,
    version: dept.version,
  };
}
