# AutoCore – Modelo de Domain Events (v1)

## 1. Objetivo

Este documento define:

- O papel dos Domain Events no AutoCore
- Diferença entre Domain Event e Integration Event
- Estratégia de publicação
- Modelo técnico
- Lista formal de eventos do sistema
- Regras de versionamento e consistência

O objetivo é permitir:

- Baixo acoplamento entre agregados
- Escalabilidade futura
- Evolução para arquitetura orientada a eventos
- Auditoria consistente

---

# 2. O Que São Domain Events

Domain Events representam algo que **já aconteceu no domínio**.

Eles são:

- Imutáveis
- Fatos históricos
- Expressão explícita de mudança de estado relevante

Exemplo conceitual:

ServiceOrderCompleted
VehicleSold
StockReduced

Eles NÃO são:

- Comandos
- Intenções
- Ações futuras

Evento sempre está no passado.

---

# 3. Por Que Precisamos de Domain Events

Sem eventos:

- Aggregates passam a depender uns dos outros
- Application Services ficam inchados
- Sistema vira procedural

Com eventos:

- ServiceOrder não precisa conhecer Financeiro
- Vehicle não conhece Accounting
- Estoque não conhece Ordem diretamente

Eventos reduzem acoplamento estrutural.

---

# 4. Tipos de Eventos no AutoCore

## 4.1 Domain Events (Internos)

- Ocorrem dentro do mesmo bounded context ou aplicação
- Podem ser síncronos inicialmente
- Garantem consistência eventual entre agregados

## 4.2 Integration Events (Externos)

- Publicados para fora do sistema
- Usados para integrações (futuro ERP, Detran, BI externo)
- Devem ser estáveis e versionados

Neste momento focaremos nos Domain Events.

---

# 5. Estrutura Técnica de um Domain Event

Todos os eventos devem conter:

- eventId (UUID)
- eventType
- occurredAt
- tenantId
- aggregateId
- aggregateType
- version
- payload

Exemplo estrutural:

{
eventId: UUID,
eventType: "ServiceOrderCompleted",
occurredAt: ISODate,
tenantId: UUID,
aggregateId: UUID,
aggregateType: "ServiceOrder",
version: 1,
payload: { ... }
}

---

# 6. Estratégia de Publicação

## 6.1 Dentro do Aggregate

Aggregate gera evento ao mudar estado.

Exemplo:

ServiceOrder.complete() {
this.status = COMPLETED
this.addDomainEvent(new ServiceOrderCompleted(...))
}

Aggregate não publica diretamente.

---

## 6.2 Application Layer

Após persistência:

- Coleta eventos do aggregate
- Publica via EventBus
- Limpa lista de eventos

---

## 6.3 EventBus (Inicialmente In-Memory)

Fase 1:

- EventBus síncrono

Fase futura:

- RabbitMQ / Kafka
- Outbox Pattern

---

# 7. Lista de Domain Events do AutoCore

---

## 7.1 Organization Context

TenantCreated
TenantSuspended
BranchCreated
BranchDeactivated

---

## 7.2 Identity Context

UserCreated
UserRoleAssigned
RoleCreated

---

## 7.3 Inventory Context

VehicleAdded
VehicleReserved
VehicleSold
VehicleTransferred

---

## 7.4 Service Order Context

ServiceOrderCreated
ServiceOrderStatusChanged
ServiceOrderCompleted
ServiceOrderCanceled
ServiceItemAdded
ServiceOrderReopened

---

## 7.5 Parts & Stock Context

PartCreated
StockIncreased
StockReduced
StockBelowMinimum

---

## 7.6 Financial Context

FinancialEntryCreated
InvoiceIssued
InvoiceCanceled

---

# 8. Casos Reais de Encadeamento

## 8.1 Concluir Ordem de Serviço

ServiceOrderCompleted
→ Handler cria FinancialEntry
→ Handler verifica estoque
→ Handler pode emitir Invoice automaticamente

## 8.2 Venda de Veículo

VehicleSold
→ Handler cria FinancialEntry
→ Handler atualiza status de estoque

## 8.3 Baixa de Peça

StockReduced
→ Se quantidade < mínimo
→ Dispara StockBelowMinimum

---

# 9. Garantia de Consistência

## 9.1 Dentro do Aggregate

Consistência forte (transacional).

## 9.2 Entre Aggregates

Consistência eventual.

Exemplo:

ServiceOrderCompleted
Financeiro pode falhar.

Estratégia recomendada:

- Outbox Pattern
- Retry
- Idempotência de handlers

---

# 10. Idempotência

Todo handler deve:

- Ser idempotente
- Validar se já processou o evento

Estratégia:

- Tabela processed_events
- Chave única por eventId

---

# 11. Versionamento de Eventos

Eventos são contratos.

Regras:

- Nunca remover campos
- Apenas adicionar campos opcionais
- Aumentar version se estrutura mudar

Exemplo:
ServiceOrderCompleted v2 adiciona discountAmount

---

# 12. Observabilidade

Eventos devem ser:

- Logados
- Monitorados
- Métricas por tipo

Métricas importantes:

- Latência de processamento
- Taxa de falha
- Retries

---

# 13. Riscos Arquiteturais

1. Evento excessivo (event storming mal definido)
2. Handler pesado demais
3. Dependência síncrona mascarada como evento
4. Falta de idempotência

---

# 14. Decisão Estratégica

Domain Events devem:

- Representar apenas fatos relevantes
- Não substituir validações de domínio
- Não virar mecanismo de workflow procedural
- Não conter lógica de negócio complexa

Eventos são consequência, não controle.

---

# 15. Caminho de Evolução

Fase 1:

- Eventos síncronos
- EventBus interno

Fase 2:

- Outbox Pattern
- Persistência de eventos

Fase 3:

- Broker externo
- Integrações

---

Versão: 1.0
