import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  FeatureGuard,
  RequireFeature,
} from '../../../../shared/feature-gating';
import { CreateEmployeeDto } from '../../application/dto/create-employee.dto';
import {
  ACTIVATE_EMPLOYEE_USE_CASE,
  CREATE_EMPLOYEE_USE_CASE,
  DEACTIVATE_EMPLOYEE_USE_CASE,
  GET_EMPLOYEE_USE_CASE,
  LIST_EMPLOYEES_USE_CASE,
} from '../../application/constants';
import type { ICreateEmployeeUseCase } from '../../application/ports/in/create-employee.usecase.port';
import type { IListEmployeesUseCase } from '../../application/ports/in/list-employees.usecase.port';
import type { IGetEmployeeUseCase } from '../../application/ports/in/get-employee.usecase.port';
import type { IDeactivateEmployeeUseCase } from '../../application/ports/in/deactivate-employee.usecase.port';
import type { IActivateEmployeeUseCase } from '../../application/ports/in/activate-employee.usecase.port';

@RequireFeature('EMPLOYEES')
@UseGuards(AuthGuard('jwt'), FeatureGuard)
@Controller('employees')
export class EmployeeController {
  constructor(
    @Inject(CREATE_EMPLOYEE_USE_CASE)
    private readonly createEmployee: ICreateEmployeeUseCase,
    @Inject(LIST_EMPLOYEES_USE_CASE)
    private readonly listEmployees: IListEmployeesUseCase,
    @Inject(GET_EMPLOYEE_USE_CASE)
    private readonly getEmployee: IGetEmployeeUseCase,
    @Inject(DEACTIVATE_EMPLOYEE_USE_CASE)
    private readonly deactivateEmployee: IDeactivateEmployeeUseCase,
    @Inject(ACTIVATE_EMPLOYEE_USE_CASE)
    private readonly activateEmployee: IActivateEmployeeUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateEmployeeDto) {
    return this.createEmployee.execute(dto);
  }

  @Get()
  async list(
    @Query('branchId') branchId?: string,
    @Query('isActive') isActive?: string,
    @Query('position') position?: string,
  ) {
    return this.listEmployees.execute({
      branchId: branchId || undefined,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
      position: position || undefined,
    });
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.getEmployee.execute(id);
  }

  @Patch(':id/deactivate')
  async deactivate(@Param('id') id: string) {
    return this.deactivateEmployee.execute(id);
  }

  @Patch(':id/activate')
  async activate(@Param('id') id: string) {
    return this.activateEmployee.execute(id);
  }
}
