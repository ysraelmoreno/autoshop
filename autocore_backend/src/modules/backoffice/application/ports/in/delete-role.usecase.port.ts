export interface IDeleteRoleUseCase {
  execute(tenantId: string, roleId: string): Promise<void>;
}
