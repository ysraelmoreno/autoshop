# AutoCore – Modelo de Domínio com Aggregates e Root Entities (v1)

## 1. Objetivo

Este documento formaliza os Aggregates, Aggregate Roots e principais invariantes do domínio do AutoCore.

O objetivo é:

- Garantir consistência transacional
- Definir limites claros de modificação
- Reduzir acoplamento entre contextos
- Preparar o sistema para crescimento e extração futura de microserviços

---

# 2. Princípios Adotados

1. Cada Aggregate possui uma única Aggregate Root.
2. Apenas a Root pode ser carregada/modificada diretamente.
3. Comunicação entre Aggregates ocorre via IDs ou Domain Events.
4. Consistência forte apenas dentro do Aggregate.
5. Consistência eventual entre Aggregates.

---

# 3. Organization Context

## 3.1 Tenant Aggregate

### Aggregate Root: Tenant

**Entidade Root:**

- Tenant

**Entidades Internas:**

- BusinessUnit
- Branch

### Invariantes

- Toda Branch pertence a um único Tenant.
- Uma BusinessUnit não pode existir sem Tenant.
- Uma Branch deve estar ativa para permitir operações.
- Um Tenant suspenso bloqueia todas as operações dependentes.

### Responsabilidades do Aggregate

- Criar/ativar/desativar Branch
- Gerenciar plano
- Validar limites de plano (ex: número máximo de usuários)

---

# 4. Identity & Access Context

## 4.1 User Aggregate

### Aggregate Root: User

**Entidades Internas:**

- UserRole

**Referências externas por ID:**

- RoleId
- BranchId

### Invariantes

- Um usuário pertence a apenas um Tenant.
- Um usuário pode ter múltiplos papéis.
- Role escopada por Branch deve respeitar o Tenant.

---

## 4.2 Role Aggregate

### Aggregate Root: Role

**Entidades Internas:**

- RolePermission

### Invariantes

- Role pertence a um Tenant.
- Permissões só podem ser atribuídas a Roles válidas.
- Role não pode ser removida se estiver vinculada a usuários ativos.

---

# 5. Inventory Context

## 5.1 Vehicle Aggregate

### Aggregate Root: Vehicle

**Entidades Internas:**

- VehicleHistory

### Invariantes

- Veículo pertence a um único Tenant.
- Veículo pertence a uma única Branch ativa.
- Veículo não pode ser vendido se já estiver SOLD.
- Alteração de status deve gerar evento de histórico.

### Regras de Consistência

- Mudança de status é transacional.
- Histórico deve ser persistido na mesma transação.

---

# 6. Service Order Context

## 6.1 ServiceOrder Aggregate

### Aggregate Root: ServiceOrder

**Entidades Internas:**

- ServiceItem
- ServiceTimelineEvent

**Referências externas por ID:**

- CustomerId
- VehicleId
- BranchId

### Invariantes

- Ordem deve pertencer a uma Branch ativa.
- Ordem deve ter pelo menos um ServiceItem para ser finalizada.
- Status deve seguir fluxo válido.
- Ordem finalizada não pode ser alterada (exceto por processo de reabertura explícito).

### Fluxo de Status (State Machine)

- OPEN → DIAGNOSIS → WAITING_PART → IN_PROGRESS → COMPLETED
- CANCELLED pode ocorrer antes de COMPLETED.

### Regras Transacionais

- Adição de ServiceItem é transacional.
- Mudança de status gera evento obrigatório.

---

# 7. Customer Context

## 7.1 Customer Aggregate

### Aggregate Root: Customer

**Entidades Internas:**

- CustomerVehicle (se modelado como entidade interna)

### Invariantes

- Cliente pertence a um Tenant.
- Documento deve ser único por Tenant.
- Histórico financeiro não é modificado por este aggregate.

---

# 8. Parts & Stock Context

## 8.1 Part Aggregate

### Aggregate Root: Part

**Entidades Internas:**

- StockMovement

### Invariantes

- Peça pertence a Tenant e Branch.
- Quantidade não pode ser negativa.
- Toda saída deve gerar StockMovement.

### Regra Crítica

- Atualização de estoque deve ser atômica.

---

# 9. Financial Context

## 9.1 FinancialEntry Aggregate

### Aggregate Root: FinancialEntry

### Invariantes

- Entrada pertence a Tenant e Branch.
- Valor não pode ser zero.
- Tipo deve ser INCOME ou EXPENSE.

---

## 9.2 Invoice Aggregate

### Aggregate Root: Invoice

**Referência externa:**

- ServiceOrderId

### Invariantes

- Fatura só pode ser emitida para ServiceOrder COMPLETED.
- Valor deve ser consistente com ServiceOrder no momento da emissão.
- Após emitida, não pode ser alterada (somente cancelada).

---

# 10. Cross-Aggregate Consistency

Exemplos:

- Concluir ServiceOrder → pode gerar FinancialEntry
- Vender Vehicle → gera FinancialEntry
- Baixa de peça → atualiza Part Aggregate

Essas operações devem ocorrer via:

- Domain Events
- Application Services
- Event Handlers

Nunca via acesso direto a outro Aggregate.

---

# 11. Domain Events Principais

- TenantSuspended
- BranchDeactivated
- ServiceOrderCompleted
- VehicleSold
- StockReduced
- InvoiceIssued

Eventos devem:

- Ser imutáveis
- Conter tenantId
- Permitir processamento assíncrono

---

# 12. Consistência e Escopo Transacional

Transações limitadas ao Aggregate.

Exemplo:

- Atualizar estoque e criar ServiceOrder → duas transações.
- Caso falhe parte externa → compensação via evento.

---

# 13. Decisões Importantes

1. Evitar Aggregates grandes.
2. ServiceOrder é o aggregate mais complexo.
3. Tenant nunca deve depender de dados operacionais.
4. RBAC nunca deve depender de estado financeiro.

---

# 14. Riscos Arquiteturais

- ServiceOrder pode crescer demais.
- Forte acoplamento entre Financeiro e OS.
- Contenção de concorrência no estoque.

Mitigações:

- Separação clara de responsabilidades.
- Uso de optimistic locking.
- Projeções para leitura pesada.

---

Versão: 1.0
