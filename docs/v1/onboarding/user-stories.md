# User Stories — Onboarding de Tenants

## Contexto

Hoje o onboarding de um novo tenant (oficina, concessionária, etc.) é um processo manual e fragmentado, composto por chamadas de API disjuntas sem fluxo guiado. As USs abaixo endereçam os 4 gaps identificados para um onboarding production-ready.

---

## US-ONB-001 — Criação atômica de Tenant + Owner

**Como** super admin do backoffice,
**Quero** criar um tenant e seu primeiro usuário administrador em uma única operação,
**Para que** eu não precise executar dois endpoints separados e copiar IDs manualmente.

### Critérios de aceitação

1. O endpoint `POST /backoffice/tenants` aceita um campo opcional `owner` com `{ email, password }`.
2. Quando `owner` é fornecido:
   - O tenant é criado normalmente.
   - Um `User` é criado (ou reutilizado se já existir) com o e-mail informado.
   - Um `TenantMembership` é criado vinculando o usuário ao tenant com role `ADMIN`.
   - O role `ADMIN` é criado no tenant com permissões padrão (lazy-create existente).
   - Tudo ocorre em uma transação — se qualquer etapa falhar, nada é persistido.
3. A resposta retorna o tenant criado **e** o `userId` do owner.
4. Se `owner` não for fornecido, o comportamento atual é mantido (apenas cria o tenant).
5. O formulário de criação de tenant no backoffice exibe uma seção "Administrador do tenant" com campos de e-mail e senha.

### Notas técnicas

- Criar `CreateTenantWithOwnerUseCase` no módulo backoffice (não no módulo tenant — é lógica de orquestração cross-module).
- Usar `PrismaService.$transaction()` para atomicidade.
- Reutilizar `IPasswordHasher` do auth module para hash da senha.
- Reutilizar `IRoleRepository.findByName()` para lazy-create do role ADMIN.

### Impacto

- Backend: novo use case, alteração no DTO e controller do backoffice.
- Frontend backoffice: adicionar seção de owner no `TenantForm`.

### Prioridade: Alta
### Estimativa: 3 story points

---

## US-ONB-002 — Fluxo de convite por e-mail

**Como** super admin do backoffice,
**Quero** enviar um convite por e-mail ao dono da oficina para que ele defina sua própria senha,
**Para que** eu não precise criar senhas em nome do cliente e transmiti-las de forma insegura.

### Critérios de aceitação

1. Existe um novo modelo `Invite` no Prisma com campos: `id`, `tenantId`, `email`, `roleName`, `token` (unique, UUID), `expiresAt`, `acceptedAt`, `createdAt`.
2. O endpoint `POST /backoffice/tenants/:tenantId/invites` cria um convite e retorna `{ inviteId, token }`.
3. Um e-mail é enviado ao destinatário contendo um link no formato: `{FRONTEND_URL}/invite/{token}`.
4. O endpoint `POST /auth/accept-invite` recebe `{ token, password }` e:
   - Valida que o token existe, não expirou e não foi usado.
   - Cria o `User` (ou reutiliza se e-mail já existir).
   - Cria o `TenantMembership` com o `roleName` do convite.
   - Marca o convite como aceito (`acceptedAt = now()`).
   - Retorna `{ accessToken, refreshToken }` para login automático.
5. Convites expiram em 7 dias (configurável via env var `INVITE_EXPIRATION_DAYS`).
6. O backoffice exibe uma seção "Convites pendentes" na página de detalhes do tenant.
7. O super admin pode reenviar ou revogar convites pendentes.

### Notas técnicas

- Novo modelo Prisma `Invite`.
- Novo módulo `invite` ou extensão do módulo backoffice (preferir módulo separado para isolamento).
- Integração com serviço de e-mail: criar port `IEmailService` no shared, implementar com Nodemailer ou serviço externo (SES, Resend, etc.).
- O `AcceptInviteUseCase` orquestra criação de user + membership + invalidação do invite em transação.
- O frontend precisa de uma página pública `/invite/:token` que exibe o formulário de definição de senha.

### Dependências

- Serviço de envio de e-mail (infraestrutura — pode ser mockado em dev com console log).
- Template de e-mail de convite.

### Prioridade: Alta
### Estimativa: 8 story points

---

## US-ONB-003 — Proteger endpoint de registro

**Como** administrador da plataforma,
**Quero** que o endpoint `POST /auth/register` exija autorização,
**Para que** usuários anônimos não possam se auto-cadastrar em tenants arbitrários.

### Critérios de aceitação

1. `POST /auth/register` passa a exigir uma das seguintes formas de autorização:
   - **Token de convite** (`invite_token` no body) — validado pelo `AcceptInviteUseCase` (US-ONB-002).
   - **JWT de super admin** (header `Authorization: Bearer ...`) — validado pelo `SuperAdminGuard`.
   - **JWT de tenant admin** (header `Authorization: Bearer ...`) — validado pelo `JwtAuthGuard` + `@RequirePermission('users:create')`.
2. Chamadas sem autorização retornam `401 Unauthorized`.
3. O fluxo de convite (US-ONB-002) continua funcionando, pois usa seu próprio endpoint `POST /auth/accept-invite`.
4. O backoffice pode registrar usuários diretamente via `POST /auth/register` usando o token de super admin.
5. Um tenant admin pode registrar funcionários da sua oficina usando seu próprio JWT (se tiver permissão `users:create`).

### Notas técnicas

- Criar um guard composto `RegisterGuard` que aceita qualquer uma das 3 formas de autenticação.
- Alternativa mais simples: mover a lógica de registro para dentro do `BackofficeController` (super admin) e do `AcceptInviteUseCase` (convite), e **remover** o endpoint público `POST /auth/register` inteiramente.
- A segunda abordagem é mais segura e mais simples — recomendada.
- Se mantiver o endpoint, adicionar `users:create` às permissões padrão do role `ADMIN`.

### Decisão de design

> **Recomendação:** remover `POST /auth/register` como endpoint público. O registro de usuários deve ocorrer exclusivamente via:
> - Backoffice (`POST /backoffice/tenants` com owner — US-ONB-001)
> - Convite (`POST /auth/accept-invite` — US-ONB-002)
> - Admin do tenant (endpoint protegido futuro)

### Prioridade: Crítica (segurança)
### Estimativa: 3 story points

---

## US-ONB-004 — Wizard de primeiro acesso

**Como** administrador de uma oficina recém-cadastrada,
**Quero** ser guiado pelos passos iniciais de configuração ao acessar o sistema pela primeira vez,
**Para que** eu consiga começar a operar rapidamente sem precisar descobrir sozinho o que configurar.

### Critérios de aceitação

1. Ao fazer login pela primeira vez em um tenant novo (nenhum dado cadastrado), o admin é redirecionado para `/setup` em vez do dashboard.
2. O wizard contém os seguintes passos:
   - **Passo 1 — Bem-vindo:** exibe o nome da oficina, explica o fluxo.
   - **Passo 2 — Filial:** formulário para cadastrar a primeira filial (nome, endereço, telefone). Se o tenant é single-branch, pré-preencher com dados do tenant.
   - **Passo 3 — Equipe:** formulário para convidar ou cadastrar os primeiros funcionários (nome, e-mail, cargo: MANAGER ou STAFF).
   - **Passo 4 — Pronto:** resumo do que foi configurado, botão "Ir para o dashboard".
3. O wizard pode ser pulado a qualquer momento ("Configurar depois").
4. O estado de conclusão do wizard é persistido (flag `onboardingCompleted` no tenant ou na membership).
5. Se o wizard já foi concluído, o admin vai direto para o dashboard.
6. Cada passo do wizard chama os endpoints existentes (`POST /branches`, `POST /auth/register` protegido ou convite).

### Notas técnicas

- **Backend:**
  - Adicionar campo `onboardingCompleted: Boolean @default(false)` ao modelo `Tenant` no Prisma.
  - Adicionar `PATCH /tenants/:id/complete-onboarding` ou incluir no `UpdateTenantUseCase`.
  - O `GET /tenants/mine` ou `GET /auth/me` deve retornar o flag `onboardingCompleted`.
- **Frontend (autocore_frontend):**
  - Criar feature `onboarding` com pages `SetupWizardPage`, components `WelcomeStep`, `BranchStep`, `TeamStep`, `CompletionStep`.
  - O `AuthGuard` verifica `onboardingCompleted` e redireciona para `/setup` se `false` e o user é ADMIN.
  - State local (React state ou URL params) para controlar o passo atual.
  - O wizard NÃO deve ser implementado no backoffice — é uma experiência do tenant admin no frontend principal.

### Dependências

- US-ONB-002 (convite por e-mail) para o passo de convidar equipe.
- US-ONB-003 (register protegido) para garantir que o cadastro de equipe é seguro.
- Módulo de branches já existente no backend.

### Prioridade: Média
### Estimativa: 13 story points

---

## Resumo de priorização

| US | Título | Prioridade | SP | Dependências |
|----|--------|------------|----|--------------|
| US-ONB-003 | Proteger endpoint de registro | Crítica | 3 | — |
| US-ONB-001 | Criação atômica Tenant + Owner | Alta | 3 | — |
| US-ONB-002 | Convite por e-mail | Alta | 8 | Serviço de e-mail |
| US-ONB-004 | Wizard de primeiro acesso | Média | 13 | US-ONB-002, US-ONB-003 |

**Total: 27 story points**

### Ordem de execução recomendada

```
US-ONB-003 (segurança) → US-ONB-001 (atômico) → US-ONB-002 (convite) → US-ONB-004 (wizard)
```

A US-ONB-003 vem primeiro porque é um risco de segurança ativo. A US-ONB-001 é independente e desbloqueia o onboarding manual seguro. A US-ONB-002 é o alicerce para um onboarding self-service. A US-ONB-004 depende das anteriores para oferecer a melhor experiência.
