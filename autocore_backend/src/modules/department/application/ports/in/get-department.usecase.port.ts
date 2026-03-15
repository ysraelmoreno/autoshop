import type { DepartmentResponseDto } from '../../dto/department-response.dto';

export interface IGetDepartmentUseCase {
  execute(id: string): Promise<DepartmentResponseDto>;
}
