import type { EmployeeResponseDto } from '../../dto/employee-response.dto';

export interface IDeactivateEmployeeUseCase {
  execute(id: string): Promise<EmployeeResponseDto>;
}
