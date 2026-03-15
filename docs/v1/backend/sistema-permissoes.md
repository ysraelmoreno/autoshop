# Sistema de Permissões — Auto Core Backend

## 1. Visão Geral

O Auto Core utiliza um sistema de autorização em **três camadas**, projetado para segurança e flexibilidade no contexto de oficinas mecânicas com múltiplas filiais.

```
┌─────────────────────────────────────────────────┐
│            Camada 1: RBAC (Role-Based)          │
│         Guard no controller — resposta rápida   │
│         "Seu cargo permite essa ação?"          │
├─────────────────────────────────────────────────┤
│         Camada 2: Branch-Scoped                 │
│         Use case — após carregar a OS           │
│         "Você pertence a essa filial?"          │
├─────────────────────────────────────────────────┤
│         Camada 3: Value-Based                   │
│         Use case — após carregar a OS           │
│         "O valor está dentro do seu limite?"    │
└─────────────────────────────────────────────────┘
```

---

## 2. Tabelas no Banco de Dados

### 2.1 `User`

Armazena credenciais. **Não contém role** — a associação é feita via `TenantMembership`.

| Campo          | Tipo     | Descrição                     |
|----------------|----------|-------------------------------|
| `id`           | String   | UUID, PK                      |
| `email`        | String   | Único, usado no login         |
| `passwordHash` | String   | Hash bcrypt                   |
| `version`      | Int      | Optimistic locking            |

### 2.2 `Role`

Define um conjunto de permissões. É **scoped por tenant** (cada oficina pode ter permissões diferentes).

| Campo          | Tipo     | Descrição                                            |
|----------------|----------|------------------------------------------------------|
| `id`           | String   | UUID, PK                                             |
| `tenantId`     | String   | FK para Tenant                                       |
| `name`         | String   | `ADMIN`, `MANAGER` ou `STAFF`                        |
| `branchId`     | String?  | Se preenchido, restringe o role a uma filial         |
| `departmentId` | String?  | Se preenchido, restringe o role a um departamento    |
| `permissions`  | Json     | Array de strings `["module:action", ...]`            |
| `version`      | Int      | Optimistic locking                                   |

**Unique constraint:** `(tenantId, name, departmentId)`

### 2.3 `TenantMembership`

**Tabela-chave**: conecta um User a um Tenant com um Role específico. Um usuário pode pertencer a múltiplos tenants com roles diferentes.

| Campo          | Tipo     | Descrição                                            |
|----------------|----------|------------------------------------------------------|
| `id`           | String   | UUID, PK                                             |
| `userId`       | String   | FK para User                                         |
| `tenantId`     | String   | FK para Tenant                                       |
| `roleId`       | String   | FK para Role                                         |
| `branchId`     | String?  | Filial do membro (para branch-scoping)               |
| `departmentId` | String?  | Departamento do membro                               |
| `version`      | Int      | Optimistic locking                                   |

**Unique constraint:** `(userId, tenantId)` — um user tem exatamente um role por tenant.

### Diagrama de Relacionamento

```
User ─────┐
          │ 1:N
          ▼
   TenantMembership ──── Role
          │                │
          │ N:1            │ contém
          ▼                ▼
       Tenant         permissions[]
```

---

## 3. Roles e Permissões Padrão

### 3.1 ADMIN

Dono da oficina ou gestor geral. Sem restrição de filial ou valor.

```json
[
  "service-order:read", "service-order:create", "service-order:approve",
  "service-order:manage", "service-order:cancel",
  "clients:read", "clients:create", "clients:update", "clients:delete",
  "inventory:read", "inventory:create", "inventory:update", "inventory:delete",
  "vehicles:read", "vehicles:create", "vehicles:update", "vehicles:delete",
  "branches:read", "branches:create", "branches:update", "branches:delete"
]
```

### 3.2 MANAGER

Gerente de filial. Pode aprovar OS até R$10.000 e somente da sua filial.

```json
[
  "service-order:read", "service-order:create", "service-order:approve",
  "service-order:manage", "service-order:cancel",
  "clients:read", "clients:create", "clients:update",
  "inventory:read", "inventory:create", "inventory:update",
  "vehicles:read"
]
```

### 3.3 STAFF

Funcionário operacional. Pode criar OS e consultar, mas **não pode aprovar, cancelar ou gerenciar**.

```json
[
  "service-order:read", "service-order:create",
  "clients:read",
  "inventory:read"
]
```

---

## 4. Formato das Permissões

Cada permissão segue o padrão `modulo:acao`:

| Módulo           | Ações disponíveis                                 |
|------------------|---------------------------------------------------|
| `service-order`  | `read`, `create`, `approve`, `manage`, `cancel`   |
| `clients`        | `read`, `create`, `update`, `delete`              |
| `inventory`      | `read`, `create`, `update`, `delete`              |
| `vehicles`       | `read`, `create`, `update`, `delete`              |
| `branches`       | `read`, `create`, `update`, `delete`              |

A permissão é armazenada como JSON array na tabela `Role` e verificada pelo `RbacPolicyRule`.

---

## 5. Fluxo de Autenticação

```
1. POST /auth/login  { email, password }
       │
       ▼
2. LoginUseCase valida credenciais
       │
       ▼
3. Gera JWT contendo:
   {
     userId: "...",
     tenantId: "...",
     email: "...",
     branchId: "..." | null
   }
       │
       ▼
4. Retorna { accessToken, refreshToken }
```

**Importante:** O `roleId` NÃO está no JWT. Ele é carregado em tempo real do `TenantMembership` a cada request pelo `AuthorizationGuard`. Isso significa que mudanças de role têm efeito imediato (sujeito ao cache de 60s do Policy Engine).

---

## 6. Fluxo de Autorização (Request)

```
Request HTTP
    │
    ▼
┌──────────────┐
│ FeatureGuard │ ← Verifica se o módulo está habilitado para o tenant
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ JwtAuthGuard │ ← Valida JWT, seta req.user com { userId, tenantId, branchId }
└──────┬───────┘
       │
       ▼
┌────────────────────┐
│ AuthorizationGuard │
│                    │
│ 1. Lê @RequirePermission('service-order:approve')
│ 2. Carrega TenantMembership pelo userId + tenantId
│ 3. Monta PolicyContext { userId, tenantId, roleId, branchId }
│ 4. Chama PolicyEngine.can(context, permission)
│    └─► RbacPolicyRule: carrega Role, verifica se permissions[] inclui a ação
│ 5. Retorna 403 se negado
└──────┬─────────────┘
       │
       ▼
   Controller
       │
       ▼
    Use Case (pode ter verificações adicionais de branch e valor)
```

---

## 7. Fluxo Específico: Aprovação de OS

A aprovação de OS é o endpoint mais protegido, com todas as três camadas:

### 7.1 Camada 1 — RBAC (Guard)

```
@Post(':id/approve')
@RequirePermission('service-order:approve')
```

O guard verifica se o Role do usuário contém `service-order:approve` na lista de permissões.

- **ADMIN:** Tem a permissão → passa
- **MANAGER:** Tem a permissão → passa
- **STAFF:** NÃO tem → **403 Forbidden** (para aqui, nem chega ao use case)

### 7.2 Camada 2 — Branch-Scope (Use Case)

Após carregar a OS do banco, o `ApproveServiceOrderUseCase` compara:

```
approver.branchId  vs  serviceOrder.branchId
```

| Aprovador (branchId) | OS (branchId) | Resultado              |
|----------------------|---------------|------------------------|
| `null` (ADMIN)       | qualquer      | Aprovado               |
| `branch-1`          | `branch-1`    | Aprovado               |
| `branch-1`          | `branch-2`    | **403** — filial errada |
| `branch-1`          | `null`        | Aprovado               |

### 7.3 Camada 3 — Value-Based (Use Case)

O `ApprovalLimitResolver` consulta o role do aprovador e retorna o limite:

| Role     | Limite de aprovação               |
|----------|-----------------------------------|
| ADMIN    | **Ilimitado** (`null`)            |
| MANAGER  | **R$10.000** (configurável via env `MANAGER_APPROVAL_LIMIT`) |
| STAFF    | R$0 (nunca chega aqui)           |

```
Se OS.getTotal() > limite → 403 "Valor excede seu limite. Solicite aprovação de um ADMIN."
```

### 7.4 Diagrama Completo de Aprovação

```
POST /service-orders/:id/approve
  Authorization: Bearer <jwt>
  Body: { "approvalChannel": "web" }
       │
       ▼
  [FeatureGuard] SERVICE_ORDERS habilitado? ─── Não → 403
       │ Sim
       ▼
  [JwtAuthGuard] JWT válido? ─── Não → 401
       │ Sim (extrai userId, tenantId, branchId)
       ▼
  [AuthorizationGuard]
    Membership existe? ─── Não → 403
    Role tem "service-order:approve"? ─── Não → 403
       │ Sim
       ▼
  [ApproveServiceOrderUseCase]
    OS existe? ─── Não → 404
    Branch match? ─── Não → 403 "filial diferente"
    Valor dentro do limite? ─── Não → 403 "valor excede limite"
       │ Tudo OK
       ▼
    order.approve(userId, "web")
    Salva no banco
    Retorna OS aprovada com approvedBy = userId
```

---

## 8. Policy Engine

O motor de políticas é extensível e baseado em uma cadeia de `PolicyRule`s.

### 8.1 Arquitetura

```
CachedPolicyEngine
    │
    ├── RbacPolicyRule (ativo hoje)
    ├── [futuro] BranchScopePolicyRule
    └── [futuro] ValueThresholdPolicyRule
```

### 8.2 Avaliação

A cadeia é percorrida em ordem. A **primeira decisão não-ABSTAIN** vence:

| Decisão   | Significado                                          |
|-----------|------------------------------------------------------|
| `ALLOW`   | Regra autoriza — para aqui                           |
| `DENY`    | Regra nega — para aqui                               |
| `ABSTAIN` | Regra não tem opinião — passa para a próxima         |

Se todas as regras retornarem `ABSTAIN`, o acesso é **negado** por padrão.

### 8.3 Cache

Decisões são cacheadas por 60 segundos (configurável via `POLICY_CACHE_TTL_MS`). A chave de cache é:

```
tenantId|roleId|branchId|departmentId|permission
```

O cache é invalidado quando:
- Permissões de um role são alteradas (`invalidateForRole`)
- O módulo é reiniciado (`invalidateAll`)

---

## 9. Permissões por Endpoint (Service Order)

| Endpoint                        | Permissão                | ADMIN | MANAGER | STAFF |
|---------------------------------|--------------------------|-------|---------|-------|
| `POST /service-orders`          | `service-order:create`   | ✅    | ✅      | ✅    |
| `POST /:id/items`               | `service-order:create`   | ✅    | ✅      | ✅    |
| `GET /service-orders`           | `service-order:read`     | ✅    | ✅      | ✅    |
| `GET /:id`                      | `service-order:read`     | ✅    | ✅      | ✅    |
| `POST /:id/approve`             | `service-order:approve`  | ✅    | ✅*     | ❌    |
| `POST /:id/start`               | `service-order:manage`   | ✅    | ✅      | ❌    |
| `POST /:id/complete`            | `service-order:manage`   | ✅    | ✅      | ❌    |
| `POST /:id/cancel`              | `service-order:cancel`   | ✅    | ✅      | ❌    |
| `PATCH /:id/assign`             | `service-order:manage`   | ✅    | ✅      | ❌    |

*\* MANAGER: sujeito a branch-scope e limite de valor (R$10.000)*

---

## 10. Como Alterar Permissões de um Usuário

### 10.1 Via Registro (API)

Ao registrar, passe `roleName` para atribuir automaticamente:

```json
POST /auth/register
{
  "email": "gerente@oficina.com",
  "password": "senha123",
  "tenantId": "tenant-001",
  "roleName": "MANAGER",
  "branchId": "branch-id-aqui"
}
```

Roles válidos: `ADMIN`, `MANAGER`, `STAFF`. Se o role não existir no banco, será auto-criado com as permissões padrão.

### 10.2 Via Banco de Dados (SQL direto)

Para promover um usuário existente:

```sql
-- 1. Encontrar o roleId do ADMIN no tenant
SELECT id, name FROM "Role" WHERE "tenantId" = '<tenant-id>' AND name = 'ADMIN';

-- 2. Atualizar a membership do usuário
UPDATE "TenantMembership"
SET "roleId" = '<admin-role-id>'
WHERE "userId" = '<user-id>' AND "tenantId" = '<tenant-id>';
```

### 10.3 Via Seed Script

```bash
cd autocore_backend
pnpm run db:seed
```

Cria os três roles padrão (ADMIN, MANAGER, STAFF) para o tenant configurado em `SEED_TENANT_ID` (default: `tenant-001`).

---

## 11. Como Adicionar uma Nova Permissão

### Passo 1: Definir a permissão

Formato: `modulo:acao` (ex: `finance:read`, `reports:export`)

### Passo 2: Proteger o endpoint

```typescript
@Post('endpoint')
@RequirePermission('finance:read')
async myEndpoint() { ... }
```

### Passo 3: Adicionar ao role

Atualize o array de permissões no banco para os roles que devem ter acesso:

```sql
UPDATE "Role"
SET permissions = permissions || '["finance:read"]'::jsonb
WHERE name = 'ADMIN' AND "tenantId" = '<tenant-id>';
```

Ou atualize os arrays `DEFAULT_ADMIN_PERMISSIONS` / `DEFAULT_MANAGER_PERMISSIONS` em `prisma-role.repository.ts` para novos tenants.

### Passo 4: Invalidar cache

O cache expira em 60s automaticamente. Para efeito imediato, reinicie o servidor.

---

## 12. Variáveis de Ambiente Relevantes

| Variável                   | Default     | Descrição                                                    |
|----------------------------|-------------|--------------------------------------------------------------|
| `JWT_SECRET`               | `dev-secret...` | Chave de assinatura do JWT                               |
| `MANAGER_APPROVAL_LIMIT`   | `10000`     | Valor máximo (R$) que MANAGER pode aprovar                   |
| `POLICY_CACHE_TTL_MS`      | `60000`     | Tempo de cache das decisões de permissão (ms)                |
| `SEED_TENANT_ID`           | `tenant-001`| Tenant usado pelo seed script                                |

---

## 13. Regra de Ouro

> **O usuário deve fazer re-login após mudança de role** para que o JWT reflita o novo `branchId`. O `roleId` é carregado em tempo real do banco, mas o `branchId` vem do JWT (emitido no login).
