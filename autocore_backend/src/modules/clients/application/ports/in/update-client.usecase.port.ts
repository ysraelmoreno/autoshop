import type { UpdateClientDto } from '../../dto/update-client.dto';
import type { ClientResponseDto } from '../../dto/client-response.dto';

export interface IUpdateClientUseCase {
  execute(id: string, dto: UpdateClientDto): Promise<ClientResponseDto | null>;
}
