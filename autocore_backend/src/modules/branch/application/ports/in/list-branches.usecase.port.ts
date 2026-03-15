import type { BranchResponseDto } from '../../dto/branch-response.dto';

export interface IListBranchesUseCase {
  execute(): Promise<BranchResponseDto[]>;
}
