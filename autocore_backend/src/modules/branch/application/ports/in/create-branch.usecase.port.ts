import type { CreateBranchDto } from '../../dto/create-branch.dto';
import type { BranchResponseDto } from '../../dto/branch-response.dto';

export interface ICreateBranchUseCase {
  execute(dto: CreateBranchDto): Promise<BranchResponseDto | null>;
}
