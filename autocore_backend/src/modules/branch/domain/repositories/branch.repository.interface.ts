import type { BranchAggregate } from '../aggregates/branch.aggregate';

export interface IBranchRepository {
  findById(tenantId: string, id: string): Promise<BranchAggregate | null>;
  findByName(tenantId: string, name: string): Promise<BranchAggregate | null>;
  list(tenantId: string): Promise<BranchAggregate[]>;
  save(tenantId: string, branch: BranchAggregate): Promise<void>;
  delete(tenantId: string, id: string): Promise<void>;
}
