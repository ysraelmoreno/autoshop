# Auto Core – Estratégia de Concorrência (Estoque e Ordem de Serviço)

## 1. Objetivo

Definir a estratégia formal de controle de concorrência para:

- Gestão de Estoque (peças e veículos)
- Ordem de Serviço (OS)

O sistema deve suportar:

- Multi-tenant
- Múltiplas filiais simultâneas
- Usuários concorrentes
- Processos automatizados (jobs, integrações, webhooks)

Sem permitir:

- Venda dupla de veículo
- Consumo duplicado de peça
- Aprovação concorrente inconsistente de OS
- Corrupção de estado

---

# 2. Tipos de Conflitos Esperados

## 2.1 Estoque de Peças

Cenários críticos:

- Dois mecânicos consumindo a mesma peça simultaneamente
- Cancelamento de OS após peça já ter sido baixada
- Transferência entre filiais enquanto outra operação consome

Risco:

→ Quantidade negativa
→ Divergência contábil
→ Inconsistência entre estoque físico e sistema

---

## 2.2 Veículos em Estoque

Cenários críticos:

- Dois vendedores tentando reservar o mesmo veículo
- Reserva expirando enquanto outro vendedor tenta vender
- Venda simultânea online + presencial

Risco:

→ Venda duplicada
→ Litígio contratual
→ Perda financeira

---

## 2.3 Ordem de Serviço (OS)

Cenários críticos:

- Dois atendentes editando orçamento
- Aprovação simultânea
- Cancelamento enquanto pagamento está sendo processado

Risco:

→ Estado inválido
→ Fluxo quebrado
→ Evento disparado incorretamente

---

# 3. Estratégia Geral

Utilizaremos um modelo híbrido:

- Optimistic Locking para maioria das entidades
- Pessimistic Locking apenas em operações críticas de estoque
- Controle transacional forte
- Versionamento de Aggregate Root
- Eventual consistency controlada via eventos

---

# 4. Controle de Concorrência por Contexto

========================================
4.1 Peças (InventoryItem Aggregate)
===================================

## Modelo

InventoryItem

- id
- tenantId
- branchId
- sku
- availableQuantity
- reservedQuantity
- version

## Estratégia

### 1) Operação padrão: Optimistic Locking

- Campo: version (integer)
- Update com cláusula WHERE version = ?
- Se 0 linhas afetadas → conflito detectado

Vantagem:

- Alta performance
- Escalável

### 2) Operação crítica: Reserva de peça

Fluxo recomendado:

BEGIN TRANSACTION
SELECT ... FOR UPDATE
Validar quantidade
Atualizar reservedQuantity
COMMIT

Uso restrito apenas para:

- Reserva inicial
- Transferência entre filiais

Não usar lock pessimista em leitura simples.

## Política de Estoque

Nunca decrementar available diretamente.

Modelo recomendado:

available = total - reserved - consumed

Isso evita inconsistência lógica.

---

========================================
4.2 Veículos (Vehicle Aggregate)
================================

Estados possíveis:

- AVAILABLE
- RESERVED
- SOLD
- BLOCKED

## Estratégia

Somente Optimistic Locking.

Motivo:

- Volume menor
- Alto valor unitário
- Conflito raro, mas crítico

Fluxo de Reserva:

1. Carregar veículo com version
2. Validar status == AVAILABLE
3. Alterar para RESERVED
4. Persistir com WHERE version = ?

Se conflito → lançar DomainException (VehicleAlreadyModified)

## Garantia adicional

Criar constraint única lógica:

CHECK que veículo não pode voltar para AVAILABLE se já estiver SOLD

Estado é máquina finita. Transições inválidas devem ser bloqueadas no domínio.

---

========================================
4.3 Ordem de Serviço (ServiceOrder Aggregate)
=============================================

Campos críticos:

- status
- items
- totalAmount
- version

## Estratégia

Somente Optimistic Locking.

Motivo:

- Muitas atualizações
- Lock pessimista criaria contenção

## Fluxo seguro

Toda modificação deve:

1. Carregar aggregate
2. Executar regras de negócio
3. Incrementar version
4. Persistir com WHERE version

## Proteção contra estado inválido

Implementar:

State Transition Guard

Exemplo:

Não permitir:

- CANCELLED → APPROVED
- PAID → DRAFT

Essas regras vivem dentro do aggregate.

---

# 5. Estratégia Transacional

Todas operações críticas devem ser:

- ACID no banco
- Dentro de boundary de Aggregate

Nunca:

- Atualizar dois aggregates diferentes na mesma transação se pertencem a bounded contexts distintos

Se necessário → usar Domain Events + Outbox Pattern.

---

# 6. Estratégia com Eventos (Consistência Eventual)

Exemplo:

ServiceOrderApproved → gera evento

InventoryReserveRequested → consumidor processa

Se falhar:

- Criar mecanismo de compensação
- Não confiar apenas em evento assíncrono para garantir integridade

Integridade primária sempre sincrônica no aggregate.

---

# 7. Escalabilidade

Para alto volume:

- Index composto: (tenant_id, branch_id, id)
- Partition por tenant se necessário
- Evitar hot rows (ex: contador global)

## Hotspot clássico

InventoryItem com alto giro pode virar gargalo.

Mitigação futura:

- Modelo baseado em ledger (append-only)
- Snapshot periódico

---

# 8. Estratégia de Retry

Para conflitos otimistas:

- Retry automático até 3x
- Backoff exponencial curto

Nunca retry infinito.

Se conflito persistir → erro funcional para o usuário.

---

# 9. Auditoria

Toda alteração crítica deve gerar:

- Log de auditoria
- Event store opcional

Especialmente:

- Alteração de estoque
- Venda de veículo
- Mudança de status de OS

---

# 10. Resumo Estratégico

Estoque:

- Optimistic + Pessimistic pontual

Veículos:

- Optimistic puro

Ordem de Serviço:

- Optimistic puro + state machine rígida

Transações:

- Sempre dentro do Aggregate
- Cross-context via eventos

---

# 11. Riscos se Mal Implementado

- Deadlocks
- Estoque negativo
- Venda duplicada
- Estados inválidos
- Event storms

Concorrência não é detalhe técnico.

É o que separa um SaaS robusto de um sistema que implode quando c
