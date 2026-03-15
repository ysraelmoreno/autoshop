export interface IDeleteInventoryItemUseCase {
  execute(id: string): Promise<boolean>;
}
