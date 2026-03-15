import type { BackofficeLoginDto } from '../../dto/backoffice-login.dto';

export interface SuperAdminLoginResult {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
}

export interface ISuperAdminLoginUseCase {
  execute(dto: BackofficeLoginDto): Promise<SuperAdminLoginResult>;
}
