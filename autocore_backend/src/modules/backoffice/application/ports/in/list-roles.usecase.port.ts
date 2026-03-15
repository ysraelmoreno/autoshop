import type { RoleAggregate } from '../../../../auth/domain/aggregates/role.aggregate';

export interface IListRolesUseCase {
  execute(tenantId: string): Promise<RoleAggregate[]>;
}
