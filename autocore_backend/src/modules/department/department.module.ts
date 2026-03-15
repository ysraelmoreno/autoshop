import { Module } from '@nestjs/common';
import {
  ACTIVATE_DEPARTMENT_USE_CASE,
  CREATE_DEPARTMENT_USE_CASE,
  DEACTIVATE_DEPARTMENT_USE_CASE,
  DEPARTMENT_REPOSITORY,
  GET_DEPARTMENT_USE_CASE,
  LIST_DEPARTMENTS_USE_CASE,
  RENAME_DEPARTMENT_USE_CASE,
} from './application/constants';
import { CreateDepartmentUseCase } from './application/use-cases/create-department.usecase';
import { ListDepartmentsUseCase } from './application/use-cases/list-departments.usecase';
import { GetDepartmentUseCase } from './application/use-cases/get-department.usecase';
import { DeactivateDepartmentUseCase } from './application/use-cases/deactivate-department.usecase';
import { ActivateDepartmentUseCase } from './application/use-cases/activate-department.usecase';
import { RenameDepartmentUseCase } from './application/use-cases/rename-department.usecase';
import { PrismaDepartmentRepository } from './infrastructure/persistence/prisma-department.repository';
import { DepartmentController } from './presentation/http/department.controller';

@Module({
  controllers: [DepartmentController],
  providers: [
    {
      provide: DEPARTMENT_REPOSITORY,
      useClass: PrismaDepartmentRepository,
    },
    {
      provide: CREATE_DEPARTMENT_USE_CASE,
      useClass: CreateDepartmentUseCase,
    },
    {
      provide: LIST_DEPARTMENTS_USE_CASE,
      useClass: ListDepartmentsUseCase,
    },
    {
      provide: GET_DEPARTMENT_USE_CASE,
      useClass: GetDepartmentUseCase,
    },
    {
      provide: DEACTIVATE_DEPARTMENT_USE_CASE,
      useClass: DeactivateDepartmentUseCase,
    },
    {
      provide: ACTIVATE_DEPARTMENT_USE_CASE,
      useClass: ActivateDepartmentUseCase,
    },
    {
      provide: RENAME_DEPARTMENT_USE_CASE,
      useClass: RenameDepartmentUseCase,
    },
  ],
  exports: [DEPARTMENT_REPOSITORY],
})
export class DepartmentModule {}
