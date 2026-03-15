import { api } from "../../../lib/api";
import type {
  Account,
  AccountDetail,
  AccountMembership,
  AddMembershipDto,
  TenantOption,
  RoleOption,
} from "../types/account.types";

export const accountService = {
  list: () => api.get<Account[]>("/backoffice/users"),

  getById: (id: string) => api.get<AccountDetail>(`/backoffice/users/${id}`),

  addMembership: (userId: string, dto: AddMembershipDto) =>
    api.post<AccountMembership>(
      `/backoffice/users/${userId}/memberships`,
      dto,
    ),

  removeMembership: (userId: string, membershipId: string) =>
    api.delete(`/backoffice/users/${userId}/memberships/${membershipId}`),

  listTenants: () => api.get<TenantOption[]>("/backoffice/tenants"),

  listRoles: (tenantId: string) =>
    api.get<RoleOption[]>(`/backoffice/tenants/${tenantId}/roles`),
};
