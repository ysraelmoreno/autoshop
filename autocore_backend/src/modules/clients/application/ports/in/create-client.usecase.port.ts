import type { CreateClientDto } from '../../dto/create-client.dto';
import type { ClientResponseDto } from '../../dto/client-response.dto';

export interface ICreateClientUseCase {
  execute(dto: CreateClientDto): Promise<ClientResponseDto>;
}
