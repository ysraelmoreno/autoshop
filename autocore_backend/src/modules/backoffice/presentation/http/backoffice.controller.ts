import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { SuperAdminGuard } from '../../infrastructure/guards/super-admin.guard';
import type { ISuperAdminLoginUseCase } from '../../application/ports/in/super-admin-login.usecase.port';
import type { IListAllTenantsUseCase } from '../../application/ports/in/list-all-tenants.usecase.port';
import type { IDeleteTenantUseCase } from '../../application/ports/in/delete-tenant.usecase.port';
import type { ICreateTenantWithOwnerUseCase } from '../../application/ports/in/create-tenant-with-owner.usecase.port';
import type { IListUsersUseCase } from '../../application/ports/in/list-users.usecase.port';
import type { IGetUserDetailUseCase } from '../../application/ports/in/get-user-detail.usecase.port';
import type { IAddUserMembershipUseCase } from '../../application/ports/in/add-user-membership.usecase.port';
import type { IRemoveUserMembershipUseCase } from '../../application/ports/in/remove-user-membership.usecase.port';
import type { IListRolesUseCase } from '../../application/ports/in/list-roles.usecase.port';
import type { ICreateRoleUseCase } from '../../application/ports/in/create-role.usecase.port';
import type { IUpdateRoleUseCase } from '../../application/ports/in/update-role.usecase.port';
import type { IDeleteRoleUseCase } from '../../application/ports/in/delete-role.usecase.port';
import type { ICreateInviteUseCase } from '../../application/ports/in/create-invite.usecase.port';
import type { IAcceptInviteUseCase } from '../../application/ports/in/accept-invite.usecase.port';
import type { IListInvitesUseCase } from '../../application/ports/in/list-invites.usecase.port';
import type { IRevokeInviteUseCase } from '../../application/ports/in/revoke-invite.usecase.port';
import type { IResendInviteUseCase } from '../../application/ports/in/resend-invite.usecase.port';
import type { IRegisterUseCase } from '../../../auth/application/ports/in/register.usecase.port';
import { CreateTenantWithOwnerDto } from '../../application/dto/create-tenant-with-owner.dto';
import { BackofficeLoginDto } from '../../application/dto/backoffice-login.dto';
import { CreateRoleDto } from '../../application/dto/create-role.dto';
import { UpdateRoleDto } from '../../application/dto/update-role.dto';
import { CreateInviteDto } from '../../application/dto/create-invite.dto';
import { AcceptInviteDto } from '../../application/dto/accept-invite.dto';
import { CreateMemberDto } from '../../application/dto/create-member.dto';
import { AddMembershipDto } from '../../application/dto/add-membership.dto';
import { REGISTER_USE_CASE } from '../../../auth/application/constants';
import {
  SUPER_ADMIN_LOGIN_USE_CASE,
  LIST_ALL_TENANTS_USE_CASE,
  DELETE_TENANT_USE_CASE,
  LIST_USERS_USE_CASE,
  LIST_ROLES_USE_CASE,
  CREATE_ROLE_USE_CASE,
  UPDATE_ROLE_USE_CASE,
  DELETE_ROLE_USE_CASE,
  CREATE_TENANT_WITH_OWNER_USE_CASE,
  CREATE_INVITE_USE_CASE,
  ACCEPT_INVITE_USE_CASE,
  LIST_INVITES_USE_CASE,
  REVOKE_INVITE_USE_CASE,
  RESEND_INVITE_USE_CASE,
  GET_USER_DETAIL_USE_CASE,
  ADD_USER_MEMBERSHIP_USE_CASE,
  REMOVE_USER_MEMBERSHIP_USE_CASE,
} from '../../application/constants';

@Controller('backoffice')
export class BackofficeController {
  constructor(
    @Inject(SUPER_ADMIN_LOGIN_USE_CASE)
    private readonly loginUseCase: ISuperAdminLoginUseCase,
    @Inject(LIST_ALL_TENANTS_USE_CASE)
    private readonly listAllTenantsUseCase: IListAllTenantsUseCase,
    @Inject(DELETE_TENANT_USE_CASE)
    private readonly deleteTenantUseCase: IDeleteTenantUseCase,
    @Inject(LIST_USERS_USE_CASE)
    private readonly listUsersUseCase: IListUsersUseCase,
    @Inject(LIST_ROLES_USE_CASE)
    private readonly listRolesUseCase: IListRolesUseCase,
    @Inject(CREATE_ROLE_USE_CASE)
    private readonly createRoleUseCase: ICreateRoleUseCase,
    @Inject(UPDATE_ROLE_USE_CASE)
    private readonly updateRoleUseCase: IUpdateRoleUseCase,
    @Inject(DELETE_ROLE_USE_CASE)
    private readonly deleteRoleUseCase: IDeleteRoleUseCase,
    @Inject(CREATE_TENANT_WITH_OWNER_USE_CASE)
    private readonly createTenantWithOwnerUseCase: ICreateTenantWithOwnerUseCase,
    @Inject(CREATE_INVITE_USE_CASE)
    private readonly createInviteUseCase: ICreateInviteUseCase,
    @Inject(ACCEPT_INVITE_USE_CASE)
    private readonly acceptInviteUseCase: IAcceptInviteUseCase,
    @Inject(LIST_INVITES_USE_CASE)
    private readonly listInvitesUseCase: IListInvitesUseCase,
    @Inject(REVOKE_INVITE_USE_CASE)
    private readonly revokeInviteUseCase: IRevokeInviteUseCase,
    @Inject(RESEND_INVITE_USE_CASE)
    private readonly resendInviteUseCase: IResendInviteUseCase,
    @Inject(REGISTER_USE_CASE)
    private readonly registerUseCase: IRegisterUseCase,
    @Inject(GET_USER_DETAIL_USE_CASE)
    private readonly getUserDetailUseCase: IGetUserDetailUseCase,
    @Inject(ADD_USER_MEMBERSHIP_USE_CASE)
    private readonly addUserMembershipUseCase: IAddUserMembershipUseCase,
    @Inject(REMOVE_USER_MEMBERSHIP_USE_CASE)
    private readonly removeUserMembershipUseCase: IRemoveUserMembershipUseCase,
  ) {}

  // ── Auth ───────────────────────────────────────────────────────────

  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @Post('login')
  async login(@Body() dto: BackofficeLoginDto) {
    const result = await this.loginUseCase.execute(dto);
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresInSeconds,
    };
  }

  // ── Tenants ────────────────────────────────────────────────────────

  @UseGuards(SuperAdminGuard)
  @Get('tenants')
  async listTenants() {
    const tenants = await this.listAllTenantsUseCase.execute();
    return tenants.map((t) => ({
      id: t.id,
      legalName: t.legalName,
      tradeName: t.tradeName,
      taxId: t.taxId,
      legalType: t.legalType,
      country: t.country,
      enabledFeatures: t.enabledFeatures,
    }));
  }

  @UseGuards(SuperAdminGuard)
  @Post('tenants')
  async createTenant(@Body() dto: CreateTenantWithOwnerDto) {
    return this.createTenantWithOwnerUseCase.execute(dto);
  }

  @UseGuards(SuperAdminGuard)
  @Delete('tenants/:id')
  async deleteTenant(@Param('id') id: string) {
    await this.deleteTenantUseCase.execute(id);
    return { deleted: true };
  }

  // ── Users ──────────────────────────────────────────────────────────

  @UseGuards(SuperAdminGuard)
  @Get('users')
  async listUsers() {
    return this.listUsersUseCase.execute();
  }

  @UseGuards(SuperAdminGuard)
  @Get('users/:userId')
  async getUserDetail(@Param('userId') userId: string) {
    return this.getUserDetailUseCase.execute(userId);
  }

  @UseGuards(SuperAdminGuard)
  @Post('users/:userId/memberships')
  async addMembership(
    @Param('userId') userId: string,
    @Body() dto: AddMembershipDto,
  ) {
    return this.addUserMembershipUseCase.execute(userId, dto);
  }

  @UseGuards(SuperAdminGuard)
  @Delete('users/:userId/memberships/:membershipId')
  async removeMembership(
    @Param('userId') userId: string,
    @Param('membershipId') membershipId: string,
  ) {
    await this.removeUserMembershipUseCase.execute(userId, membershipId);
    return { deleted: true };
  }

  // ── Roles ──────────────────────────────────────────────────────────

  @UseGuards(SuperAdminGuard)
  @Get('tenants/:tenantId/roles')
  async listRoles(@Param('tenantId') tenantId: string) {
    const roles = await this.listRolesUseCase.execute(tenantId);
    return roles.map((r) => ({
      id: r.id,
      name: r.name,
      permissions: r.permissions.map((p) => p.toString()),
      branchId: r.branchId,
      departmentId: r.departmentId,
    }));
  }

  @UseGuards(SuperAdminGuard)
  @Post('tenants/:tenantId/roles')
  async createRole(
    @Param('tenantId') tenantId: string,
    @Body() dto: CreateRoleDto,
  ) {
    const role = await this.createRoleUseCase.execute(tenantId, dto);
    return {
      id: role.id,
      name: role.name,
      permissions: role.permissions.map((p) => p.toString()),
    };
  }

  @UseGuards(SuperAdminGuard)
  @Patch('tenants/:tenantId/roles/:roleId')
  async updateRole(
    @Param('tenantId') tenantId: string,
    @Param('roleId') roleId: string,
    @Body() dto: UpdateRoleDto,
  ) {
    const role = await this.updateRoleUseCase.execute(tenantId, roleId, dto);
    return {
      id: role.id,
      name: role.name,
      permissions: role.permissions.map((p) => p.toString()),
    };
  }

  @UseGuards(SuperAdminGuard)
  @Delete('tenants/:tenantId/roles/:roleId')
  async deleteRole(
    @Param('tenantId') tenantId: string,
    @Param('roleId') roleId: string,
  ) {
    await this.deleteRoleUseCase.execute(tenantId, roleId);
    return { deleted: true };
  }

  // ── Invites ────────────────────────────────────────────────────────

  @UseGuards(SuperAdminGuard)
  @Post('tenants/:tenantId/invites')
  async createInvite(
    @Param('tenantId') tenantId: string,
    @Body() dto: CreateInviteDto,
  ) {
    return this.createInviteUseCase.execute(tenantId, dto);
  }

  @UseGuards(SuperAdminGuard)
  @Get('tenants/:tenantId/invites')
  async listInvites(@Param('tenantId') tenantId: string) {
    return this.listInvitesUseCase.execute(tenantId);
  }

  @UseGuards(SuperAdminGuard)
  @Delete('tenants/:tenantId/invites/:inviteId')
  async revokeInvite(
    @Param('tenantId') tenantId: string,
    @Param('inviteId') inviteId: string,
  ) {
    await this.revokeInviteUseCase.execute(tenantId, inviteId);
    return { revoked: true };
  }

  @UseGuards(SuperAdminGuard)
  @Post('tenants/:tenantId/invites/:inviteId/resend')
  async resendInvite(
    @Param('tenantId') tenantId: string,
    @Param('inviteId') inviteId: string,
  ) {
    return this.resendInviteUseCase.execute(tenantId, inviteId);
  }

  /** Public endpoint — no SuperAdminGuard. Invited users accept here. */
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @Post('accept-invite')
  async acceptInvite(@Body() dto: AcceptInviteDto) {
    return this.acceptInviteUseCase.execute(dto);
  }

  // ── Members (direct registration by SuperAdmin) ────────────────────

  @Throttle({ default: { ttl: 60_000, limit: 20 } })
  @UseGuards(SuperAdminGuard)
  @Post('tenants/:tenantId/members')
  async createMember(
    @Param('tenantId') tenantId: string,
    @Body() dto: CreateMemberDto,
  ) {
    return this.registerUseCase.execute({
      email: dto.email,
      password: dto.password,
      tenantId,
      roleName: dto.roleName,
      branchId: dto.branchId,
      departmentId: dto.departmentId,
    });
  }
}
