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
import type { ICreateDepartmentUseCase } from '../../application/ports/in/create-department.usecase.port';
import type { IListDepartmentsUseCase } from '../../application/ports/in/list-departments.usecase.port';
import type { IGetDepartmentUseCase } from '../../application/ports/in/get-department.usecase.port';
import type { CreateDepartmentDto } from '../../application/dto/create-department.dto';
import {
  ACTIVATE_DEPARTMENT_USE_CASE,
  CREATE_DEPARTMENT_USE_CASE,
  DEACTIVATE_DEPARTMENT_USE_CASE,
  GET_DEPARTMENT_USE_CASE,
  LIST_DEPARTMENTS_USE_CASE,
  RENAME_DEPARTMENT_USE_CASE,
} from '../../application/constants';
import type { DeactivateDepartmentUseCase } from '../../application/use-cases/deactivate-department.usecase';
import type { ActivateDepartmentUseCase } from '../../application/use-cases/activate-department.usecase';
import type { RenameDepartmentUseCase } from '../../application/use-cases/rename-department.usecase';

@RequireFeature('DEPARTMENTS')
@UseGuards(AuthGuard('jwt'), FeatureGuard)
@Controller('departments')
export class DepartmentController {
  constructor(
    @Inject(CREATE_DEPARTMENT_USE_CASE)
    private readonly createDepartment: ICreateDepartmentUseCase,
    @Inject(LIST_DEPARTMENTS_USE_CASE)
    private readonly listDepartments: IListDepartmentsUseCase,
    @Inject(GET_DEPARTMENT_USE_CASE)
    private readonly getDepartment: IGetDepartmentUseCase,
    @Inject(DEACTIVATE_DEPARTMENT_USE_CASE)
    private readonly deactivateDepartment: DeactivateDepartmentUseCase,
    @Inject(ACTIVATE_DEPARTMENT_USE_CASE)
    private readonly activateDepartment: ActivateDepartmentUseCase,
    @Inject(RENAME_DEPARTMENT_USE_CASE)
    private readonly renameDepartment: RenameDepartmentUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateDepartmentDto) {
    return this.createDepartment.execute(dto);
  }

  @Get()
  async list(
    @Query('isActive') isActive?: string,
    @Query('type') type?: string,
  ) {
    return this.listDepartments.execute({
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
      type,
    });
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.getDepartment.execute(id);
  }

  @Patch(':id/deactivate')
  async deactivate(@Param('id') id: string) {
    return this.deactivateDepartment.execute(id);
  }

  @Patch(':id/activate')
  async activate(@Param('id') id: string) {
    return this.activateDepartment.execute(id);
  }

  @Patch(':id/rename')
  async rename(@Param('id') id: string, @Body() body: { name: string }) {
    return this.renameDepartment.execute(id, body.name);
  }
}
