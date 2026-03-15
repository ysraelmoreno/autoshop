import type { TokenPair } from '../out/token-service.interface';

/**
 * Port (in): refresh token use case. Implemented by application; used by presentation.
 */
export interface IRefreshTokenUseCase {
  execute(refreshToken: string): Promise<TokenPair>;
}
