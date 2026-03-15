import type { BranchResponseDto } from '../../dto/branch-response.dto';

export interface IGetBranchUseCase {
  execute(id: string): Promise<BranchResponseDto | null>;
}
