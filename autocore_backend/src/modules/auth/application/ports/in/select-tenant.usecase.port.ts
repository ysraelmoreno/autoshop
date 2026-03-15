import type { TokenPair } from '../out/token-service.interface';

/**
 * Port (in): switch the active tenant for an authenticated user.
 */
export interface ISelectTenantUseCase {
  execute(userId: string, tenantId: string): Promise<TokenPair>;
}
