import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateBranchDto } from '../../application/dto/create-branch.dto';
import { UpdateBranchDto } from '../../application/dto/update-branch.dto';
import {
  CREATE_BRANCH_USE_CASE,
  DELETE_BRANCH_USE_CASE,
  GET_BRANCH_USE_CASE,
  LIST_BRANCHES_USE_CASE,
  UPDATE_BRANCH_USE_CASE,
} from '../../application/constants';
import type { ICreateBranchUseCase } from '../../application/ports/in/create-branch.usecase.port';
import type { IDeleteBranchUseCase } from '../../application/ports/in/delete-branch.usecase.port';
import type { IGetBranchUseCase } from '../../application/ports/in/get-branch.usecase.port';
import type { IListBranchesUseCase } from '../../application/ports/in/list-branches.usecase.port';
import type { IUpdateBranchUseCase } from '../../application/ports/in/update-branch.usecase.port';

@UseGuards(AuthGuard('jwt'))
@Controller('branches')
export class BranchController {
  constructor(
    @Inject(CREATE_BRANCH_USE_CASE) private readonly create: ICreateBranchUseCase,
    @Inject(GET_BRANCH_USE_CASE) private readonly get: IGetBranchUseCase,
    @Inject(LIST_BRANCHES_USE_CASE) private readonly list: IListBranchesUseCase,
    @Inject(UPDATE_BRANCH_USE_CASE) private readonly update: IUpdateBranchUseCase,
    @Inject(DELETE_BRANCH_USE_CASE) private readonly deleteBranch: IDeleteBranchUseCase,
  ) {}

  @Post()
  async createBranch(@Body() dto: CreateBranchDto) {
    return this.create.execute(dto);
  }

  @Get()
  async listBranches() {
    return this.list.execute();
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.get.execute(id);
  }

  @Patch(':id')
  async updateBranch(@Param('id') id: string, @Body() dto: UpdateBranchDto) {
    return this.update.execute(id, dto);
  }

  @Delete(':id')
  async deleteById(@Param('id') id: string) {
    return this.deleteBranch.execute(id);
  }
}
