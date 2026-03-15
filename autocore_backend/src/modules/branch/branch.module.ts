import { Module } from '@nestjs/common';
import {
  BRANCH_REPOSITORY,
  CREATE_BRANCH_USE_CASE,
  DELETE_BRANCH_USE_CASE,
  GET_BRANCH_USE_CASE,
  LIST_BRANCHES_USE_CASE,
  UPDATE_BRANCH_USE_CASE,
} from './application/constants';
import { CreateBranchUseCase } from './application/use-cases/create-branch.usecase';
import { DeleteBranchUseCase } from './application/use-cases/delete-branch.usecase';
import { GetBranchUseCase } from './application/use-cases/get-branch.usecase';
import { ListBranchesUseCase } from './application/use-cases/list-branches.usecase';
import { UpdateBranchUseCase } from './application/use-cases/update-branch.usecase';
import { PrismaBranchRepository } from './infrastructure/persistence/prisma-branch.repository';
import { BranchController } from './presentation/http/branch.controller';

@Module({
  controllers: [BranchController],
  providers: [
    { provide: BRANCH_REPOSITORY, useClass: PrismaBranchRepository },
    { provide: CREATE_BRANCH_USE_CASE, useClass: CreateBranchUseCase },
    { provide: GET_BRANCH_USE_CASE, useClass: GetBranchUseCase },
    { provide: LIST_BRANCHES_USE_CASE, useClass: ListBranchesUseCase },
    { provide: UPDATE_BRANCH_USE_CASE, useClass: UpdateBranchUseCase },
    { provide: DELETE_BRANCH_USE_CASE, useClass: DeleteBranchUseCase },
  ],
})
export class BranchModule {}
