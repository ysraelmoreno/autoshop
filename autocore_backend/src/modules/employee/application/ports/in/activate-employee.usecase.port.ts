import type { EmployeeResponseDto } from '../../dto/employee-response.dto';

export interface IActivateEmployeeUseCase {
  execute(id: string): Promise<EmployeeResponseDto>;
}
