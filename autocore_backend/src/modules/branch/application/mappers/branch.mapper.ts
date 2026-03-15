import type { BranchAggregate } from '../../domain/aggregates/branch.aggregate';
import type { BranchResponseDto } from '../dto/branch-response.dto';

export function toBranchResponse(branch: BranchAggregate): BranchResponseDto {
  return {
    id: branch.id,
    name: branch.name,
    version: branch.version,
  };
}
