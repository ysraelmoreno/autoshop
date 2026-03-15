// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['eslint.config.mjs'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      'prettier/prettier': ['error', { endOfLine: 'auto' }],
    },
  },
  // REGRA A1: Domain must not depend on Nest, ORM, infrastructure, or presentation
  {
    files: ['src/**/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@nestjs/*', '@nestjs/*/*'],
              message: 'Domain must not depend on NestJS.',
            },
            {
              group: ['prisma', 'prisma/*', 'typeorm', 'typeorm/*'],
              message: 'Domain must not depend on ORM.',
            },
            {
              group: ['**/infrastructure/**', '**/infrastructure'],
              message: 'Domain must not depend on infrastructure.',
            },
            {
              group: ['**/presentation/**', '**/presentation'],
              message: 'Domain must not depend on presentation.',
            },
          ],
        },
      ],
    },
  },
  // REGRA A2: Application must not depend on infrastructure
  {
    files: ['src/**/application/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/infrastructure/**', '**/infrastructure'],
              message: 'Application must not depend on infrastructure.',
            },
          ],
        },
      ],
    },
  },
  // REGRA A3: Presentation must not depend on domain or infrastructure
  {
    files: ['src/**/presentation/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/domain/**', '**/domain'],
              message: 'Presentation must not depend on domain.',
            },
            {
              group: ['**/infrastructure/**', '**/infrastructure'],
              message: 'Presentation must not depend on infrastructure.',
            },
          ],
        },
      ],
    },
  },
);
