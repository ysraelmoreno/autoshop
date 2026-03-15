import type { LoginDto } from '../../dto/login.dto';
import type { TokenPair } from '../out/token-service.interface';

export interface MembershipInfo {
  tenantId: string;
  roleId: string;
  branchId: string | null;
}

export interface LoginResult extends TokenPair {
  memberships: MembershipInfo[];
}

/**
 * Port (in): login use case. Implemented by application; used by presentation (HTTP adapter).
 */
export interface ILoginUseCase {
  execute(dto: LoginDto): Promise<LoginResult>;
}
