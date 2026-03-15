import { execSync } from 'node:child_process';

/**
 * US-019: Architectural boundary tests.
 * Runs dependency-cruiser and fails if any rule is violated:
 *   A1  – Domain independent of infra/presentation/nestjs/orm/application
 *   A2  – Application independent of infrastructure
 *   A3  – Presentation independent of domain/infrastructure
 *   A4  – No cross-module domain access
 *   A5  – No circular dependencies
 */
describe('US-019: Architectural Boundaries', () => {
  it('dependency-cruiser reports zero violations', () => {
    try {
      execSync(
        'npx depcruise src --config dependency-cruiser.config.cjs --output-type err',
        { encoding: 'utf-8', stdio: 'pipe' },
      );
    } catch (error: unknown) {
      const exec = error as { stdout?: string; stderr?: string };
      throw new Error(
        `Architectural violations found:\n${exec.stdout ?? ''}${exec.stderr ?? ''}`,
      );
    }
  });
});
