export interface IDeleteBranchUseCase {
  execute(id: string): Promise<boolean>;
}
