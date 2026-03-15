import type { ClientResponseDto } from '../../dto/client-response.dto';

export interface IGetClientUseCase {
  execute(id: string): Promise<ClientResponseDto | null>;
}
