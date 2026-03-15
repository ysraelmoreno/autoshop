# Policy Engine – Autorização Extensível (US-018)

## Visão Geral

O sistema de autorização do AutoCore evoluiu de um `RbacPolicyEvaluator` monolítico para uma **Policy Engine com cadeia de regras e cache de decisão**. A arquitetura suporta RBAC hoje e está preparada para ABAC (Attribute-Based Access Control) sem quebrar contratos existentes.

### Antes (RBAC monolítico)

```
AuthorizationGuard → RbacPolicyEvaluator → RoleRepository (DB a cada request)
```

### Agora (Policy Engine)

```
AuthorizationGuard → CachedPolicyEngine → [RbacPolicyRule, ...futuras regras]
                          ↕                          ↓
                     Cache (TTL)              RoleRepository (DB)
```

---

## Arquitetura

### Componentes

| Componente | Camada | Responsabilidade |
|---|---|---|
| `PolicyContext` | Application (port) | Dados do sujeito, recurso e ambiente |
| `PolicyDecision` | Domain | `ALLOW \| DENY \| ABSTAIN` |
| `PolicyRule` | Domain (interface) | Contrato para qualquer regra de autorização |
| `RbacPolicyRule` | Infrastructure | Implementação RBAC: valida role + permissions + branch |
| `CachedPolicyEngine` | Infrastructure | Orquestra a cadeia de regras com cache TTL |

### Fluxo de Avaliação

1. `AuthorizationGuard` monta o `PolicyContext` e chama `engine.can(context, permission)`
2. `CachedPolicyEngine` verifica o cache:
   - **Cache hit** → retorna decisão imediata
   - **Cache miss** → percorre a cadeia de `PolicyRule[]` em ordem
3. Para cada regra na cadeia:
   - `ALLOW` → para, retorna `true`
   - `DENY` → para, retorna `false`
   - `ABSTAIN` → continua para a próxima regra
4. Se todas retornaram `ABSTAIN` → nega acesso (deny-by-default)
5. Resultado é cacheado com TTL

---

## PolicyContext

```typescript
interface PolicyContext {
  // RBAC (obrigatórios)
  userId: string;
  tenantId: string;
  roleId: string;
  branchId?: string | null;

  // ABAC (extensão)
  resourceAttributes?: Record<string, unknown>;
  environmentAttributes?: Record<string, unknown>;
}
```

- **`resourceAttributes`** — Atributos do recurso sendo acessado. Exemplos: `{ ownerId: "uuid", status: "DRAFT", module: "service-order" }`
- **`environmentAttributes`** — Atributos do ambiente. Exemplos: `{ ipAddress: "192.168.1.1", requestTime: "2026-03-04T10:30:00Z" }`

O `AuthorizationGuard` pode ser estendido para popular esses campos a partir do request, headers, ou decorators customizados.

---

## Cache de Decisão

| Configuração | Default | Descrição |
|---|---|---|
| `POLICY_CACHE_TTL_MS` (env) | `60000` (60s) | Tempo de vida de cada entrada no cache |
| Sweep interval | 120s | Limpeza periódica de entradas expiradas |

**Chave do cache:** `tenantId|roleId|branchId|permission`

**Invalidação programática:**

```typescript
// Invalida cache de uma role específica (ex: após editar permissões)
engine.invalidateForRole(tenantId, roleId);

// Limpa todo o cache
engine.invalidateAll();
```

> **Nota:** Regras ABAC que dependem de `resourceAttributes` ou `environmentAttributes` podem exigir chaves de cache mais granulares. Quando isso for necessário, a `cacheKey()` do engine deve ser estendida.

---

## Como Plugar uma Nova Regra

### 1. Criar a classe da regra

Crie um arquivo em `modules/auth/infrastructure/policies/`:

```typescript
// modules/auth/infrastructure/policies/time-restriction-policy.rule.ts

import { Injectable } from '@nestjs/common';
import type { Permission } from '../../domain/value-objects/permission.vo';
import type { PolicyContext } from '../../application/ports/out/policy-evaluator.interface';
import type { PolicyDecision } from '../../domain/policies/policy-decision';
import type { PolicyRule } from '../../domain/policies/policy-rule.interface';

@Injectable()
export class TimeRestrictionPolicyRule implements PolicyRule {
  readonly name = 'TIME_RESTRICTION';

  async evaluate(
    context: PolicyContext,
    _permission: Permission,
  ): Promise<PolicyDecision> {
    const hour = context.environmentAttributes?.requestHour as number | undefined;
    if (hour == null) return 'ABSTAIN';

    // Bloqueia acesso fora do horário comercial (8h–18h)
    if (hour < 8 || hour >= 18) return 'DENY';

    return 'ABSTAIN'; // Sem opinião → delega para a próxima regra
  }
}
```

### 2. Registrar a regra no `AuthModule`

Adicione a regra como provider e inclua no array `POLICY_RULES`:

```typescript
// auth.module.ts

import { TimeRestrictionPolicyRule } from './infrastructure/policies/time-restriction-policy.rule';

@Module({
  providers: [
    // ... providers existentes ...

    RbacPolicyRule,
    TimeRestrictionPolicyRule, // ← novo

    {
      provide: POLICY_RULES,
      useFactory: (time: TimeRestrictionPolicyRule, rbac: RbacPolicyRule) => [
        time, // ← avaliada ANTES do RBAC
        rbac,
      ],
      inject: [TimeRestrictionPolicyRule, RbacPolicyRule],
    },

    { provide: POLICY_EVALUATOR, useClass: CachedPolicyEngine },
  ],
})
export class AuthModule {}
```

### 3. (Opcional) Popular os atributos no Guard

Se a regra depende de `resourceAttributes` ou `environmentAttributes`, estenda o `AuthorizationGuard` para popular esses campos:

```typescript
// authorization.guard.ts — dentro de canActivate()

const allowed = await this.policy.can(
  {
    userId: user.id,
    tenantId: user.tenantId,
    roleId: user.roleId,
    branchId: user.branchId ?? userPayload.branchId ?? null,
    environmentAttributes: {
      requestHour: new Date().getHours(),
      ipAddress: req.ip,
    },
  },
  permission,
);
```

---

## Exemplos de Regras ABAC

### Regra: Apenas o dono pode editar

```typescript
@Injectable()
export class OwnerOnlyPolicyRule implements PolicyRule {
  readonly name = 'OWNER_ONLY';

  async evaluate(
    context: PolicyContext,
    permission: Permission,
  ): Promise<PolicyDecision> {
    if (permission.action !== 'update' && permission.action !== 'delete') {
      return 'ABSTAIN';
    }

    const ownerId = context.resourceAttributes?.ownerId as string | undefined;
    if (!ownerId) return 'ABSTAIN';

    return ownerId === context.userId ? 'ABSTAIN' : 'DENY';
  }
}
```

### Regra: Bloquear operações em OS aprovada

```typescript
@Injectable()
export class ServiceOrderStatusPolicyRule implements PolicyRule {
  readonly name = 'SO_STATUS_LOCK';

  async evaluate(
    context: PolicyContext,
    permission: Permission,
  ): Promise<PolicyDecision> {
    if (permission.module !== 'service-order') return 'ABSTAIN';
    if (permission.action === 'read') return 'ABSTAIN';

    const status = context.resourceAttributes?.status as string | undefined;
    if (status === 'APPROVED' || status === 'CANCELLED') return 'DENY';

    return 'ABSTAIN';
  }
}
```

### Regra: Rate limit por IP (deny temporário)

```typescript
@Injectable()
export class RateLimitPolicyRule implements PolicyRule {
  readonly name = 'RATE_LIMIT';
  private readonly counters = new Map<string, { count: number; resetAt: number }>();

  async evaluate(
    context: PolicyContext,
    _permission: Permission,
  ): Promise<PolicyDecision> {
    const ip = context.environmentAttributes?.ipAddress as string | undefined;
    if (!ip) return 'ABSTAIN';

    const now = Date.now();
    const entry = this.counters.get(ip);
    if (!entry || entry.resetAt <= now) {
      this.counters.set(ip, { count: 1, resetAt: now + 60_000 });
      return 'ABSTAIN';
    }

    entry.count++;
    if (entry.count > 100) return 'DENY';

    return 'ABSTAIN';
  }
}
```

---

## Ordem das Regras (Importa)

A ordem no array `POLICY_RULES` define a prioridade. Regras restritivas devem vir **antes** do RBAC:

```
[RateLimitRule, TimeRestrictionRule, OwnerOnlyRule, RbacPolicyRule]
  ↓ ABSTAIN         ↓ ABSTAIN          ↓ ABSTAIN       ↓ ALLOW/DENY
```

**Padrão recomendado:**

1. **Deny-fast rules** — Rate limit, IP blocklist, maintenance mode
2. **Attribute rules** — Horário, ownership, status do recurso
3. **RBAC** — Sempre por último como fallback principal

---

## Considerações para Produção

### Cache com ABAC

Quando `resourceAttributes` ou `environmentAttributes` influenciam a decisão, a chave do cache precisa incluí-los. Caso contrário, uma decisão para `resource A` pode ser retornada incorretamente para `resource B`. Opções:

1. **Desabilitar cache para regras ABAC** — Simples, mas perde performance
2. **Estender `cacheKey()`** — Incluir hash dos attributes na chave
3. **Cache por camada** — Cachear apenas a decisão RBAC, avaliar ABAC em tempo real

### Persistência de Policies

Hoje as regras são definidas em código. Para evolução futura:

- Regras ABAC podem ser armazenadas em banco (tabela `PolicyRule`)
- Um `DynamicPolicyRule` carrega regras do banco e avalia via expression engine
- O array `POLICY_RULES` incluiria esse `DynamicPolicyRule` como mais um item na cadeia

### Auditoria de Decisão

Para debug e compliance, o `CachedPolicyEngine` pode ser estendido para logar cada decisão:

```
[POLICY] ALLOW | user=abc tenant=t1 | service-order:create | rules: RBAC
[POLICY] DENY  | user=xyz tenant=t1 | service-order:update | rules: SO_STATUS_LOCK (CANCELLED)
```

---

## Referência de Arquivos

| Arquivo | Descrição |
|---|---|
| `auth/domain/policies/policy-decision.ts` | Tipo `PolicyDecision` |
| `auth/domain/policies/policy-rule.interface.ts` | Interface `PolicyRule` |
| `auth/application/ports/out/policy-evaluator.interface.ts` | `IPolicyEvaluator` + `PolicyContext` |
| `auth/application/constants.ts` | Tokens `POLICY_EVALUATOR`, `POLICY_RULES` |
| `auth/infrastructure/policies/rbac-policy.rule.ts` | Regra RBAC |
| `auth/infrastructure/policies/cached-policy-engine.ts` | Engine com cache |
| `auth/auth.module.ts` | Wiring das regras |
