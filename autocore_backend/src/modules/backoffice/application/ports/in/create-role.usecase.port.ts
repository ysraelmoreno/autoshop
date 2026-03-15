import type { RoleAggregate } from '../../../../auth/domain/aggregates/role.aggregate';
import type { CreateRoleDto } from '../../dto/create-role.dto';

export interface ICreateRoleUseCase {
  execute(tenantId: string, dto: CreateRoleDto): Promise<RoleAggregate>;
}
