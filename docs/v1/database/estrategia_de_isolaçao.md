# AutoCore – Estratégia de Multi‑Tenant Isolation no Banco (v1)

## 1. Objetivo

Definir a estratégia de isolamento multi-tenant no nível de banco de dados para o AutoCore, considerando:

- Segurança forte entre tenants
- Escalabilidade horizontal
- Performance previsível
- Evolução de MVP para enterprise
- Compatibilidade com arquitetura modular (NestJS)

Este documento cobre:

- Modelos de isolamento possíveis
- Comparação técnica
- Estratégia recomendada por fase
- Padrões de implementação
- Riscos e mitigação

---

# 2. Modelos Clássicos de Multi‑Tenant Isolation

Existem três estratégias principais:

1. Shared Database + Shared Schema (Row-Level)
2. Shared Database + Isolated Schema (Schema per Tenant)
3. Database per Tenant

---

# 3. Modelo 1 – Shared Database + Shared Schema

## Descrição

Todos os tenants compartilham o mesmo banco e o mesmo schema.
Todas as tabelas possuem coluna obrigatória:

- tenant_id

Toda query deve filtrar por tenant_id.

## Exemplo

service_orders

- id
- tenant_id
- branch_id
- status
- ...

---

## Vantagens

- Simples de operar
- Menor custo infra
- Fácil onboarding de novos tenants
- Ideal para MVP

---

## Desvantagens

- Risco de vazamento por erro de query
- Necessidade de disciplina extrema
- Performance pode degradar com alto volume
- Backups não isolados por tenant

---

# 4. Modelo 2 – Shared Database + Schema per Tenant

## Descrição

Cada tenant possui seu próprio schema no mesmo banco.

public
tenant_1
tenant_2
tenant_3

---

## Vantagens

- Isolamento estrutural maior
- Evita erro de filtro por tenant_id
- Backup por schema possível
- Boa escalabilidade intermediária

---

## Desvantagens

- Complexidade operacional maior
- Migrações precisam rodar por schema
- Conexões podem aumentar
- Difícil para milhares de tenants

---

# 5. Modelo 3 – Database per Tenant

## Descrição

Cada tenant possui banco independente.

---

## Vantagens

- Isolamento máximo
- Backup individual
- Escalabilidade independente
- Ideal para clientes enterprise

---

## Desvantagens

- Complexidade operacional alta
- Provisionamento automatizado obrigatório
- Custos maiores
- Observabilidade mais complexa

---

# 6. Estratégia Recomendada para AutoCore

## Fase 1 – MVP e Early Growth

Modelo: Shared Database + Shared Schema

Regras obrigatórias:

- Todas as tabelas possuem tenant_id NOT NULL
- Índices compostos (tenant_id, id)
- Repository base aplica filtro automático
- Proibição de queries diretas sem tenant filter

Adicional recomendado:

- Row-Level Security (PostgreSQL)

---

## Fase 2 – Crescimento e Grandes Redes

Modelo híbrido:

- Pequenos e médios → Shared Schema
- Grandes redes → Database per Tenant

Arquitetura deve permitir roteamento dinâmico de conexão.

---

# 7. Implementação Técnica (PostgreSQL)

## 7.1 Estrutura Base

Todas as tabelas:

- id (UUID)
- tenant_id (UUID)
- created_at
- updated_at
- deleted_at (soft delete)

Índices:

CREATE INDEX idx_service_orders_tenant
ON service_orders (tenant_id);

---

## 7.2 Row-Level Security (RLS)

Habilitar RLS:

ALTER TABLE service_orders ENABLE ROW LEVEL SECURITY;

Policy:

CREATE POLICY tenant_isolation
ON service_orders
USING (tenant_id = current_setting('app.tenant_id')::uuid);

Aplicação deve definir:

SET app.tenant_id = '...';

Isso evita vazamento mesmo com erro de query.

---

# 8. Estratégia de Conexão

## Tenant Resolver

Middleware:

1. Extrai tenant do JWT
2. Valida existência
3. Injeta tenantId no contexto
4. Define variável de sessão no banco

---

## Connection Strategy

Se Shared Schema:

- Uma pool global

Se Database per Tenant:

- Pool por tenant
- Cache de conexões

---

# 9. Estratégia de Escalabilidade

## Sharding Futuro

Possível shard por:

- tenant_id hash
- região geográfica

## Separação de Leitura e Escrita

- Read replicas
- Queries analíticas isoladas

---

# 10. Auditoria e Segurança

Regras obrigatórias:

- Nunca confiar apenas em filtro no código
- Validar tenant no nível da aplicação e banco
- Logar tenant_id em todas operações

Auditoria deve incluir:

- tenant_id
- user_id
- resource
- action

---

# 11. Riscos Críticos

1. Vazamento de dados por erro humano
2. Query pesada afetando todos tenants
3. Crescimento descontrolado de tabela

Mitigações:

- RLS obrigatório
- Índices bem definidos
- Partitioning por tenant_id se necessário
- Monitoramento por tenant

---

# 12. Decisão Estratégica Final

Para AutoCore:

Começar com:
Shared Database + Shared Schema + Row-Level Security.

Arquitetar desde o início para permitir:

- Extração futura para Database per Tenant
- Roteamento dinâmico de conexão

Evitar começar com Database per Tenant.
Complexidade prematura destrói velocidade.

---

Versão: 1.0
