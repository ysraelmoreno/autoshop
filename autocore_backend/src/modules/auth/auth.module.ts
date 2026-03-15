import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import {
  GET_CURRENT_USER_USE_CASE,
  LIST_TENANTS_USE_CASE,
  LOGIN_USE_CASE,
  PASSWORD_HASHER,
  POLICY_EVALUATOR,
  POLICY_RULES,
  REFRESH_TOKEN_STORE,
  REFRESH_TOKEN_USE_CASE,
  REGISTER_USE_CASE,
  ROLE_REPOSITORY,
  SELECT_TENANT_USE_CASE,
  TENANT_MEMBERSHIP_REPOSITORY,
  TOKEN_SERVICE,
  USER_REPOSITORY,
} from './application/constants';
import { GetCurrentUserUseCase } from './application/use-cases/get-current-user.usecase';
import { ListTenantsUseCase } from './application/use-cases/list-tenants.usecase';
import { LoginUseCase } from './application/use-cases/login.usecase';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token.usecase';
import { RegisterUseCase } from './application/use-cases/register.usecase';
import { SelectTenantUseCase } from './application/use-cases/select-tenant.usecase';
import { AuthorizationGuard } from './infrastructure/guards/authorization.guard';
import { JwtAuthGuard } from './infrastructure/guards/jwt-auth.guard';
import { JwtStrategy } from './infrastructure/jwt/jwt.strategy';
import { JwtTokenService } from './infrastructure/jwt/jwt-token.service';
import { BcryptPasswordHasher } from './infrastructure/password/bcrypt-password-hasher';
import { PrismaRoleRepository } from './infrastructure/persistence/prisma-role.repository';
import { PrismaUserRepository } from './infrastructure/persistence/prisma-user.repository';
import { PrismaTenantMembershipRepository } from './infrastructure/persistence/prisma-tenant-membership.repository';
import { PrismaRefreshTokenRepository } from './infrastructure/persistence/prisma-refresh-token.repository';
import { RbacPolicyRule } from './infrastructure/policies/rbac-policy.rule';
import { CachedPolicyEngine } from './infrastructure/policies/cached-policy-engine';
import { TenantEntityModule } from '../tenant/tenant.module';
import { AuthController } from './presentation/http/auth.controller';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error(
    'JWT_SECRET env var is required. Set it in .env (see .env.example).',
  );
}

@Module({
  imports: [
    TenantEntityModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    { provide: USER_REPOSITORY, useClass: PrismaUserRepository },
    { provide: ROLE_REPOSITORY, useClass: PrismaRoleRepository },
    {
      provide: TENANT_MEMBERSHIP_REPOSITORY,
      useClass: PrismaTenantMembershipRepository,
    },
    { provide: PASSWORD_HASHER, useClass: BcryptPasswordHasher },
    { provide: TOKEN_SERVICE, useClass: JwtTokenService },
    { provide: REFRESH_TOKEN_STORE, useClass: PrismaRefreshTokenRepository },
    RbacPolicyRule,
    {
      provide: POLICY_RULES,
      useFactory: (rbac: RbacPolicyRule) => [rbac],
      inject: [RbacPolicyRule],
    },
    { provide: POLICY_EVALUATOR, useClass: CachedPolicyEngine },
    { provide: JwtStrategy, useFactory: () => new JwtStrategy(JWT_SECRET) },
    { provide: LOGIN_USE_CASE, useClass: LoginUseCase },
    { provide: REGISTER_USE_CASE, useClass: RegisterUseCase },
    { provide: REFRESH_TOKEN_USE_CASE, useClass: RefreshTokenUseCase },
    { provide: SELECT_TENANT_USE_CASE, useClass: SelectTenantUseCase },
    { provide: LIST_TENANTS_USE_CASE, useClass: ListTenantsUseCase },
    { provide: GET_CURRENT_USER_USE_CASE, useClass: GetCurrentUserUseCase },
    JwtAuthGuard,
    AuthorizationGuard,
  ],
  exports: [
    TOKEN_SERVICE,
    REFRESH_TOKEN_STORE,
    REGISTER_USE_CASE,
    USER_REPOSITORY,
    ROLE_REPOSITORY,
    TENANT_MEMBERSHIP_REPOSITORY,
    PASSWORD_HASHER,
    JwtAuthGuard,
    AuthorizationGuard,
    POLICY_EVALUATOR,
  ],
})
export class AuthModule {}
