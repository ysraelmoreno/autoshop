import type { EmployeeResponseDto } from '../../dto/employee-response.dto';
import type { CreateEmployeeDto } from '../../dto/create-employee.dto';

export interface ICreateEmployeeUseCase {
  execute(dto: CreateEmployeeDto): Promise<EmployeeResponseDto>;
}
