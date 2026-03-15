import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { ISuperAdminRepository } from '../../domain/repositories/super-admin.repository.interface';
import type { IPasswordHasher } from '../../../auth/application/ports/out/password-hasher.interface';
import type { BackofficeLoginDto } from '../dto/backoffice-login.dto';
import type {
  ISuperAdminLoginUseCase,
  SuperAdminLoginResult,
} from '../ports/in/super-admin-login.usecase.port';
import { SUPER_ADMIN_REPOSITORY } from '../constants';
import { PASSWORD_HASHER } from '../../../auth/application/constants';

const ACCESS_EXPIRES = '1h';
const REFRESH_EXPIRES = '7d';

@Injectable()
export class SuperAdminLoginUseCase implements ISuperAdminLoginUseCase {
  constructor(
    @Inject(SUPER_ADMIN_REPOSITORY)
    private readonly superAdminRepository: ISuperAdminRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    private readonly jwtService: JwtService,
  ) {}

  async execute(dto: BackofficeLoginDto): Promise<SuperAdminLoginResult> {
    const admin = await this.superAdminRepository.findByEmail(dto.email);
    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await this.passwordHasher.compare(
      dto.password,
      admin.passwordHash,
    );
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokenPayload = {
      sub: admin.id,
      email: admin.email,
      type: 'super_admin' as const,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(tokenPayload, { expiresIn: ACCESS_EXPIRES }),
      this.jwtService.signAsync(
        { ...tokenPayload, type: 'super_admin_refresh' },
        { expiresIn: REFRESH_EXPIRES },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresInSeconds: 3600,
    };
  }
}
