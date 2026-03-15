import type { RoleAggregate } from '../../../../auth/domain/aggregates/role.aggregate';
import type { UpdateRoleDto } from '../../dto/update-role.dto';

export interface IUpdateRoleUseCase {
  execute(
    tenantId: string,
    roleId: string,
    dto: UpdateRoleDto,
  ): Promise<RoleAggregate>;
}
