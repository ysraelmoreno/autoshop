export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
export const ROLE_REPOSITORY = Symbol('ROLE_REPOSITORY');
export const TENANT_MEMBERSHIP_REPOSITORY = Symbol(
  'TENANT_MEMBERSHIP_REPOSITORY',
);
export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');
export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');
export const REFRESH_TOKEN_STORE = Symbol('REFRESH_TOKEN_STORE');
export const POLICY_EVALUATOR = Symbol('POLICY_EVALUATOR');
export const POLICY_RULES = Symbol('POLICY_RULES');

/** Ports (in) – primary / driving */
export const LOGIN_USE_CASE = Symbol('LOGIN_USE_CASE');
export const REGISTER_USE_CASE = Symbol('REGISTER_USE_CASE');
export const REFRESH_TOKEN_USE_CASE = Symbol('REFRESH_TOKEN_USE_CASE');
export const SELECT_TENANT_USE_CASE = Symbol('SELECT_TENANT_USE_CASE');
export const LIST_TENANTS_USE_CASE = Symbol('LIST_TENANTS_USE_CASE');
export const GET_CURRENT_USER_USE_CASE = Symbol('GET_CURRENT_USER_USE_CASE');

/** Metadata key for @RequirePermission(); read by AuthorizationGuard. */
export const REQUIRE_PERMISSION = 'REQUIRE_PERMISSION';
