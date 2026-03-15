/**
 * Optional abstraction for use cases. Keeps controllers thin and avoids God Services.
 * Application layer orchestrates; domain holds business rules.
 */
export interface BaseUseCase<Input, Output> {
  execute(input: Input): Promise<Output>;
}
