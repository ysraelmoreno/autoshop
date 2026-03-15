import type { ClientResponseDto } from '../../dto/client-response.dto';

export interface IListClientsUseCase {
  execute(): Promise<ClientResponseDto[]>;
}
