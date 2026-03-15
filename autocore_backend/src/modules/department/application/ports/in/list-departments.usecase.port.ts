import type { DepartmentResponseDto } from '../../dto/department-response.dto';

export interface ListDepartmentsOptions {
  isActive?: boolean;
  type?: string;
}

export interface IListDepartmentsUseCase {
  execute(options?: ListDepartmentsOptions): Promise<DepartmentResponseDto[]>;
}
