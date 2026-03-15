# Auto Core – Backend Detailed Implementation Backlog

## 1. Objetivo

Transformar toda a arquitetura definida (Monolito Modular, DDD, Multi-tenant, RBAC, Concorrência, Eventos, Lint Arquitetural) em um backlog executável com User Stories (US) e refinamentos técnicos obrigatórios.

Critério de prioridade:

- P0 → MVP vendável
- P1 → Robustez operacional
- P2 → Escalabilidade e evolução arquitetural

---

# 🔵 ÉPICO 1 – Fundação Arquitetural (P0)

## US-001 – Estrutura Base do Monolito Modular

**Como** desenvolvedor
**Quero** a estrutura modular padronizada
**Para** garantir separação de camadas e bounded contexts

### Critérios de Aceite

- Estrutura modules/\* com application, domain, infrastructure, presentation
- shared/ criado com base-aggregate, domain-event
- Nenhuma dependência circular

### Refinamento Técnico

- Criar template de módulo padrão
- Criar AggregateRoot base com id, tenantId, version
- Configurar path aliases no tsconfig
- Adicionar dependency-cruiser no projeto
- Pipeline CI falhando em violação arquitetural

---

## US-002 – Configuração Multi-Tenant Base

**Como** sistema
**Quero** isolar dados por tenant
**Para** garantir segurança entre clientes

### Critérios de Aceite

- Middleware injeta tenantId no request context
- Repository exige tenantId obrigatório
- Todas entidades possuem tenantId

### Refinamento Técnico

- Criar TenantContext (request scoped)
- Criar BaseRepository<T> com enforceTenant()
- Adicionar regra lint: proibir método sem tenantId
- Index composto (tenant_id, id)

---

# 🔵 ÉPICO 2 – Autenticação e RBAC (P0)

## US-003 – Cadastro e Login

### Critérios

- JWT com tenantId embutido
- Senha hash segura
- Refresh token

### Refinamento Técnico

- AuthModule isolado
- Domain independente de JWT
- Guard que popula TenantContext
- Testes unitários de Auth sem framework acoplado

---

## US-004 – RBAC Base

### Critérios

- Roles: ADMIN, MANAGER, STAFF
- Permissões por módulo
- Restrição por filial (branchId opcional)

### Refinamento Técnico

- Criar Role aggregate
- Criar Permission Value Object
- Criar AuthorizationGuard desacoplado
- Policy interface preparada para evolução ABAC
- Proibir acesso direto via decorator sem passar pelo guard

---

# 🔵 ÉPICO 3 – Clientes (P0)

## US-005 – CRUD Cliente

### Critérios

- Cadastro PF/PJ
- Busca por documento
- Histórico futuro preparado

### Refinamento Técnico

- Cliente como Aggregate Root
- version obrigatório
- Repository interface no domain
- Infra implementando via Prisma/ORM
- Controller chamando apenas UseCase
- Teste de concorrência com optimistic locking

---

# 🔵 ÉPICO 4 – Ordem de Serviço (Core do MVP) (P0)

## US-006 – Criar OS (DRAFT)

### Critérios

- Criar OS vinculada a cliente
- Status inicial DRAFT

### Refinamento Técnico

- ServiceOrderAggregate com state machine
- ServiceOrderStatus como Value Object
- create-service-order.usecase.ts
- Persistência via repository interface
- version incrementado

---

## US-007 – Adicionar Itens na OS

### Critérios

- Adicionar peça ou serviço
- Recalcular total

### Refinamento Técnico

- Item como Entity interna do aggregate
- Total calculado dentro do aggregate
- Proibir cálculo no UseCase

---

## US-008 – Aprovar OS

### Critérios

- Transição DRAFT → APPROVED
- Publicar evento ServiceOrderApproved

### Refinamento Técnico

- Validar transição no aggregate
- version obrigatório
- Publicar DomainEvent
- Persistir via Outbox Pattern
- Não chamar Inventory diretamente

---

## US-009 – Cancelar OS

### Critérios

- CANCELLED só permitido em estados válidos
- Evento compensatório se necessário

### Refinamento Técnico

- Implementar regras de transição no aggregate
- Evento ServiceOrderCancelled
- Handler idempotente

---

# 🔵 ÉPICO 5 – Estoque (P0)

## US-010 – CRUD Peças

### Refinamento Técnico

- InventoryItem como Aggregate Root
- availableQuantity + reservedQuantity
- Proibir estoque negativo no domínio
- Constraint no banco como reforço

---

## US-011 – Reserva de Estoque via Evento

### Critérios

- Consumir ServiceOrderApproved
- Reservar peças

### Refinamento Técnico

- Implementar handler no inventory module
- SELECT FOR UPDATE apenas na reserva
- Idempotência obrigatória
- Publicar InventoryReserved ou InventoryReservationFailed

---

# 🔵 ÉPICO 6 – Auditoria (P1)

## US-012 – Log Estruturado

### Refinamento Técnico

- Interceptor global
- Log por tenant
- CorrelationId

---

## US-013 – Auditoria de Mudanças Críticas

### Refinamento Técnico

- Criar AuditEntry aggregate
- Persistir via evento
- Nunca acoplar audit no aggregate principal

---

# 🔵 ÉPICO 7 – Veículos (P1)

## US-014 – CRUD Veículo

### Refinamento Técnico

- VehicleAggregate com estados AVAILABLE, RESERVED, SOLD
- version obrigatório

---

## US-015 – Reserva e Venda de Veículo

### Refinamento Técnico

- Optimistic locking puro
- Constraint impedindo SOLD → AVAILABLE
- Evento VehicleSold

---

# 🔵 ÉPICO 8 – Eventos e Outbox (P1)

## US-016 – Implementar Outbox Pattern

### Refinamento Técnico

- Tabela outbox
- Transação única aggregate + evento
- Worker interno processando eventos
- Idempotência via eventId

---

# 🔵 ÉPICO 9 – Multi-Branch (P2)

## US-017 – Estrutura de Filial

### Refinamento Técnico

- branchId nas entidades críticas
- Restrição no RBAC
- Index composto (tenant_id, branch_id)

---

# 🔵 ÉPICO 10 – Policy Engine Base (P2)

## US-018 – Interface de Policy Evaluation

### Refinamento Técnico

- Criar PolicyEvaluator interface
- Implementação inicial RBAC-only
- Preparar extensão para ABAC
- Cache de decisão

---

# 🔵 ÉPICO 11 – Hardening Arquitetural (P2)

## US-019 – Testes Arquiteturais

### Refinamento Técnico

- dependency-cruiser no CI
- Teste falha se domain importar infra
- Teste falha se cross-module direto

---

## US-020 – Testes de Concorrência

### Refinamento Técnico

- Simular 50 requests paralelos
- Garantir ausência de estoque negativo
- Garantir ausência de venda duplicada

---

# 📌 Métrica de Conclusão do MVP

O backend está pronto para produção quando:

- Zero violação arquitetural
- Zero estoque negativo sob teste concorrente
- Zero cross-tenant data leak
- Todas operações críticas possuem version
- Eventos persistidos via outbox

---

# Observação Estratégica Final

Se qualquer US for implementada violando camadas arquiteturais:

Ela deve ser considerada incompleta.

Entrega funcional sem disciplina arquitetural é dívida técnica imediata.
