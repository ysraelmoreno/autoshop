import type { EmployeeResponseDto } from '../../dto/employee-response.dto';

export interface ListEmployeesOptions {
  branchId?: string;
  isActive?: boolean;
  position?: string;
}

export interface IListEmployeesUseCase {
  execute(options?: ListEmployeesOptions): Promise<EmployeeResponseDto[]>;
}
