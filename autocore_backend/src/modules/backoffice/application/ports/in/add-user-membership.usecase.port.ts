import type { AddMembershipDto } from '../../dto/add-membership.dto';
import type { UserMembershipDetailDto } from '../../dto/user-detail-response.dto';

export interface IAddUserMembershipUseCase {
  execute(
    userId: string,
    dto: AddMembershipDto,
  ): Promise<UserMembershipDetailDto>;
}
