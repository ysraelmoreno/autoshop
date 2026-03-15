import type { UserDetailResponseDto } from '../../dto/user-detail-response.dto';

export interface IGetUserDetailUseCase {
  execute(userId: string): Promise<UserDetailResponseDto>;
}
