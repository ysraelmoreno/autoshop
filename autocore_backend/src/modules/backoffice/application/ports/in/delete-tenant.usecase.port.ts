export interface IDeleteTenantUseCase {
  execute(tenantId: string): Promise<void>;
}
