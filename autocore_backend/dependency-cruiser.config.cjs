/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // REGRA A1: Domain must not depend on infrastructure, presentation, Nest, or ORM
    {
      name: 'domain-no-infrastructure',
      severity: 'error',
      from: { path: '^src/(shared/domain|modules/[^/]+/domain)/' },
      to: { path: 'infrastructure' },
    },
    {
      name: 'domain-no-presentation',
      severity: 'error',
      from: { path: '^src/(shared/domain|modules/[^/]+/domain)/' },
      to: { path: 'presentation' },
    },
    {
      name: 'domain-no-nestjs',
      severity: 'error',
      from: { path: '^src/(shared/domain|modules/[^/]+/domain)/' },
      to: { path: '^node_modules/@nestjs/' },
    },
    {
      name: 'domain-no-prisma',
      severity: 'error',
      from: { path: '^src/(shared/domain|modules/[^/]+/domain)/' },
      to: { path: '^node_modules/(prisma|@prisma)/' },
    },
    {
      name: 'domain-no-typeorm',
      severity: 'error',
      from: { path: '^src/(shared/domain|modules/[^/]+/domain)/' },
      to: { path: '^node_modules/typeorm' },
    },
    // REGRA A1b: Domain must not depend on application
    {
      name: 'domain-no-application',
      severity: 'error',
      from: { path: '^src/(shared/domain|modules/[^/]+/domain)/' },
      to: { path: '/application/' },
    },
    // REGRA A2: Application must not depend on infrastructure
    {
      name: 'application-no-infrastructure',
      severity: 'error',
      from: { path: '^src/(shared/application|modules/[^/]+/application)/' },
      to: { path: 'infrastructure' },
    },
    // REGRA A3: Presentation must not depend on domain or infrastructure
    {
      name: 'presentation-no-domain',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/presentation/' },
      to: { path: 'domain' },
    },
    {
      name: 'presentation-no-infrastructure',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/presentation/' },
      to: { path: 'infrastructure' },
    },
    // REGRA A4: No direct cross-module domain access
    // modules/X/domain cannot import modules/Y/domain (communication via contracts/events)
    {
      name: 'no-cross-module-domain',
      severity: 'error',
      comment: 'Bounded context isolation: domain of one module must not import domain of another.',
      from: { path: '^src/modules/([^/]+)/domain/' },
      to: {
        path: '^src/modules/([^/]+)/domain/',
        pathNot: '^src/modules/$1/domain/',
      },
    },
    // REGRA A5: No circular dependencies
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: './tsconfig.json',
    },
    reporterOptions: {
      dot: { collapsePattern: 'node_modules/[^/]+' },
    },
  },
};
