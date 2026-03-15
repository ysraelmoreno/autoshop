import type { CreateDepartmentDto } from '../../dto/create-department.dto';
import type { DepartmentResponseDto } from '../../dto/department-response.dto';

export interface ICreateDepartmentUseCase {
  execute(dto: CreateDepartmentDto): Promise<DepartmentResponseDto>;
}
