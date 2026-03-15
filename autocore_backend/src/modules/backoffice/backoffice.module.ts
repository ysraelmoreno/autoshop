import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthModule } from '../auth/auth.module';
import { TenantEntityModule } from '../tenant/tenant.module';
import { BackofficeController } from './presentation/http/backoffice.controller';
import { TeamController } from './presentation/http/team.controller';
import { InvitePublicController } from './presentation/http/invite-public.controller';
import { SuperAdminGuard } from './infrastructure/guards/super-admin.guard';
import { PrismaSuperAdminRepository } from './infrastructure/persistence/prisma-super-admin.repository';
import { PrismaInviteRepository } from './infrastructure/persistence/prisma-invite.repository';
import { ConsoleEmailService } from './infrastructure/email/console-email.service';
import { SuperAdminLoginUseCase } from './application/use-cases/super-admin-login.usecase';
import { ListAllTenantsUseCase } from './application/use-cases/list-all-tenants.usecase';
import { DeleteTenantUseCase } from './application/use-cases/delete-tenant.usecase';
import { ListUsersUseCase } from './application/use-cases/list-users.usecase';
import { ListRolesUseCase } from './application/use-cases/list-roles.usecase';
import { CreateRoleUseCase } from './application/use-cases/create-role.usecase';
import { UpdateRoleUseCase } from './application/use-cases/update-role.usecase';
import { DeleteRoleUseCase } from './application/use-cases/delete-role.usecase';
import { CreateTenantWithOwnerUseCase } from './application/use-cases/create-tenant-with-owner.usecase';
import { CreateInviteUseCase } from './application/use-cases/create-invite.usecase';
import { AcceptInviteUseCase } from './application/use-cases/accept-invite.usecase';
import { ListInvitesUseCase } from './application/use-cases/list-invites.usecase';
import { RevokeInviteUseCase } from './application/use-cases/revoke-invite.usecase';
import { ResendInviteUseCase } from './application/use-cases/resend-invite.usecase';
import { CompleteOnboardingUseCase } from './application/use-cases/complete-onboarding.usecase';
import { GetUserDetailUseCase } from './application/use-cases/get-user-detail.usecase';
import { AddUserMembershipUseCase } from './application/use-cases/add-user-membership.usecase';
import { RemoveUserMembershipUseCase } from './application/use-cases/remove-user-membership.usecase';
import {
  SUPER_ADMIN_REPOSITORY,
  SUPER_ADMIN_LOGIN_USE_CASE,
  LIST_ALL_TENANTS_USE_CASE,
  DELETE_TENANT_USE_CASE,
  LIST_USERS_USE_CASE,
  LIST_ROLES_USE_CASE,
  CREATE_ROLE_USE_CASE,
  UPDATE_ROLE_USE_CASE,
  DELETE_ROLE_USE_CASE,
  CREATE_TENANT_WITH_OWNER_USE_CASE,
  INVITE_REPOSITORY,
  EMAIL_SERVICE,
  CREATE_INVITE_USE_CASE,
  ACCEPT_INVITE_USE_CASE,
  LIST_INVITES_USE_CASE,
  REVOKE_INVITE_USE_CASE,
  RESEND_INVITE_USE_CASE,
  COMPLETE_ONBOARDING_USE_CASE,
  GET_USER_DETAIL_USE_CASE,
  ADD_USER_MEMBERSHIP_USE_CASE,
  REMOVE_USER_MEMBERSHIP_USE_CASE,
} from './application/constants';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error(
    'JWT_SECRET env var is required. Set it in .env (see .env.example).',
  );
}

@Module({
  imports: [
    AuthModule,
    TenantEntityModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [BackofficeController, TeamController, InvitePublicController],
  providers: [
    { provide: SUPER_ADMIN_REPOSITORY, useClass: PrismaSuperAdminRepository },
    { provide: INVITE_REPOSITORY, useClass: PrismaInviteRepository },
    { provide: EMAIL_SERVICE, useClass: ConsoleEmailService },

    { provide: SUPER_ADMIN_LOGIN_USE_CASE, useClass: SuperAdminLoginUseCase },
    { provide: LIST_ALL_TENANTS_USE_CASE, useClass: ListAllTenantsUseCase },
    { provide: DELETE_TENANT_USE_CASE, useClass: DeleteTenantUseCase },
    { provide: LIST_USERS_USE_CASE, useClass: ListUsersUseCase },
    { provide: LIST_ROLES_USE_CASE, useClass: ListRolesUseCase },
    { provide: CREATE_ROLE_USE_CASE, useClass: CreateRoleUseCase },
    { provide: UPDATE_ROLE_USE_CASE, useClass: UpdateRoleUseCase },
    { provide: DELETE_ROLE_USE_CASE, useClass: DeleteRoleUseCase },
    {
      provide: CREATE_TENANT_WITH_OWNER_USE_CASE,
      useClass: CreateTenantWithOwnerUseCase,
    },
    { provide: CREATE_INVITE_USE_CASE, useClass: CreateInviteUseCase },
    { provide: ACCEPT_INVITE_USE_CASE, useClass: AcceptInviteUseCase },
    { provide: LIST_INVITES_USE_CASE, useClass: ListInvitesUseCase },
    { provide: REVOKE_INVITE_USE_CASE, useClass: RevokeInviteUseCase },
    { provide: RESEND_INVITE_USE_CASE, useClass: ResendInviteUseCase },
    {
      provide: COMPLETE_ONBOARDING_USE_CASE,
      useClass: CompleteOnboardingUseCase,
    },
    {
      provide: GET_USER_DETAIL_USE_CASE,
      useClass: GetUserDetailUseCase,
    },
    {
      provide: ADD_USER_MEMBERSHIP_USE_CASE,
      useClass: AddUserMembershipUseCase,
    },
    {
      provide: REMOVE_USER_MEMBERSHIP_USE_CASE,
      useClass: RemoveUserMembershipUseCase,
    },

    SuperAdminGuard,
  ],
})
export class BackofficeModule {}
