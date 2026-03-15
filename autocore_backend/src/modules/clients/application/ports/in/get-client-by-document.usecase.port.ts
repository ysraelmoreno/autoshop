import type { ClientResponseDto } from '../../dto/client-response.dto';

export interface IGetClientByDocumentUseCase {
  execute(document: string): Promise<ClientResponseDto | null>;
}
