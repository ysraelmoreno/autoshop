import type { UpdateBranchDto } from '../../dto/update-branch.dto';
import type { BranchResponseDto } from '../../dto/branch-response.dto';

export interface IUpdateBranchUseCase {
  execute(id: string, dto: UpdateBranchDto): Promise<BranchResponseDto | null>;
}
