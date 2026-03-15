import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import {
  ACTIVATE_EMPLOYEE_USE_CASE,
  CREATE_EMPLOYEE_USE_CASE,
  DEACTIVATE_EMPLOYEE_USE_CASE,
  EMPLOYEE_REPOSITORY,
  GET_EMPLOYEE_USE_CASE,
  LIST_EMPLOYEES_USE_CASE,
  USER_REGISTRATION_PORT,
} from './application/constants';
import { CreateEmployeeUseCase } from './application/use-cases/create-employee.usecase';
import { ListEmployeesUseCase } from './application/use-cases/list-employees.usecase';
import { GetEmployeeUseCase } from './application/use-cases/get-employee.usecase';
import { DeactivateEmployeeUseCase } from './application/use-cases/deactivate-employee.usecase';
import { ActivateEmployeeUseCase } from './application/use-cases/activate-employee.usecase';
import { PrismaEmployeeRepository } from './infrastructure/persistence/prisma-employee.repository';
import { AuthUserRegistrationAdapter } from './infrastructure/adapters/auth-user-registration.adapter';
import { EmployeeController } from './presentation/http/employee.controller';

@Module({
  imports: [AuthModule],
  controllers: [EmployeeController],
  providers: [
    {
      provide: EMPLOYEE_REPOSITORY,
      useClass: PrismaEmployeeRepository,
    },
    {
      provide: USER_REGISTRATION_PORT,
      useClass: AuthUserRegistrationAdapter,
    },
    {
      provide: CREATE_EMPLOYEE_USE_CASE,
      useClass: CreateEmployeeUseCase,
    },
    {
      provide: LIST_EMPLOYEES_USE_CASE,
      useClass: ListEmployeesUseCase,
    },
    {
      provide: GET_EMPLOYEE_USE_CASE,
      useClass: GetEmployeeUseCase,
    },
    {
      provide: DEACTIVATE_EMPLOYEE_USE_CASE,
      useClass: DeactivateEmployeeUseCase,
    },
    {
      provide: ACTIVATE_EMPLOYEE_USE_CASE,
      useClass: ActivateEmployeeUseCase,
    },
  ],
  exports: [EMPLOYEE_REPOSITORY],
})
export class EmployeeModule {}
