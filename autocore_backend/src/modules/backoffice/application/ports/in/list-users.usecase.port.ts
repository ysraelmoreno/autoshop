import type { UserResponseDto } from '../../dto/user-response.dto';

export interface IListUsersUseCase {
  execute(): Promise<UserResponseDto[]>;
}
