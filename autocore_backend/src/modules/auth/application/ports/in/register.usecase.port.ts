import type { RegisterDto } from '../../dto/register.dto';

/**
 * Port (in): register use case. Implemented by application; used by presentation.
 */
export interface IRegisterUseCase {
  execute(dto: RegisterDto): Promise<{ userId: string }>;
}
