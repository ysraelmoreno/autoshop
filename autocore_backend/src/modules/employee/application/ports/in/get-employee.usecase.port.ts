import type { EmployeeResponseDto } from '../../dto/employee-response.dto';

export interface IGetEmployeeUseCase {
  execute(id: string): Promise<EmployeeResponseDto | null>;
}
