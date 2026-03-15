# Auto Core – Backlog Técnico Priorizado

## 1. Objetivo

Transformar toda a definição arquitetural (multi-tenant, RBAC, domínio, concorrência, eventos) em um backlog executável e priorizado.

Critério de priorização utilizado:

- P0 → Essencial para MVP funcional e vendável
- P1 → Necessário para robustez inicial
- P2 → Escalabilidade e diferenciação
- P3 → Expansões futuras

---

# 2. Fase 0 – Fundamentos Arquiteturais (P0)

## 2.1 Setup Base do Projeto

- [P0] Estrutura modular (modules por bounded context)
- [P0] Configuração multi-tenant (tenant_id obrigatório)
- [P0] Estrutura base de migrations
- [P0] Configuração de ambiente (dev, staging, prod)

Entrega esperada:
Base técnica pronta para crescimento sem retrabalho estrutural.

---

# 3. Fase 1 – Núcleo do MVP (P0)

## 3.1 Autenticação e Autorização Inicial

- [P0] Cadastro de Tenant
- [P0] Cadastro de Usuário
- [P0] Login com JWT
- [P0] RBAC básico (Admin, Manager, Staff)
- [P0] Middleware de validação de tenant

## 3.2 Gestão de Clientes

- [P0] CRUD Cliente
- [P0] Busca por documento
- [P0] Listagem por tenant

## 3.3 Ordem de Serviço (MVP Simplificado)

- [P0] Criar OS (DRAFT)
- [P0] Adicionar itens
- [P0] Calcular total
- [P0] Aprovar OS
- [P0] Concluir OS
- [P0] Cancelar OS
- [P0] State machine básica
- [P0] Optimistic Locking implementado

## 3.4 Estoque Simplificado

- [P0] CRUD Peça
- [P0] Controle de quantidade
- [P0] Reserva ao aprovar OS
- [P0] Impedir estoque negativo
- [P0] Controle de concorrência crítico

Entrega do MVP:
Oficina pequena consegue operar ponta-a-ponta.

---

# 4. Fase 2 – Robustez Operacional (P1)

## 4.1 Auditoria

- [P1] Log estruturado
- [P1] Auditoria de mudanças críticas
- [P1] Histórico de status OS

## 4.2 Concorrência Avançada

- [P1] Retry automático para conflito otimista
- [P1] SELECT FOR UPDATE para reservas críticas
- [P1] Testes automatizados de concorrência

## 4.3 Domain Events + Outbox

- [P1] Estrutura base de Domain Events
- [P1] Implementação do Outbox Pattern
- [P1] Evento ServiceOrderApproved
- [P1] Evento InventoryReserved

Entrega esperada:
Sistema resiliente sob uso simultâneo.

---

# 5. Fase 3 – Concessionária (P1)

## 5.1 Gestão de Veículos

- [P1] CRUD Veículo
- [P1] Status AVAILABLE / RESERVED / SOLD
- [P1] Reserva de veículo
- [P1] Venda com controle otimista
- [P1] Histórico de status

Entrega:
Produto passa a atender redes de concessionárias.

---

# 6. Fase 4 – Multi-Branch e Hierarquia (P2)

- [P2] Estrutura formal de filial
- [P2] Restrição por branch no RBAC
- [P2] Transferência de estoque entre filiais
- [P2] Relatórios consolidados por tenant

---

# 7. Fase 5 – Policy Engine (RBAC + ABAC) (P2)

- [P2] Modelagem de políticas dinâmicas
- [P2] Motor de avaliação de políticas
- [P2] Cache de decisões
- [P2] Auditoria de decisões de autorização

---

# 8. Fase 6 – Escalabilidade e Performance (P2)

- [P2] Indexação avançada
- [P2] Particionamento por tenant
- [P2] Monitoramento de hotspots
- [P2] Métricas por tenant

---

# 9. Fase 7 – Diferenciação de Produto (P3)

- [P3] Webhooks por tenant
- [P3] API pública documentada
- [P3] Relatórios avançados
- [P3] Dashboard analítico
- [P3] Feature flags por plano

---

# 10. Ordem Recomendada de Execução (Realista)

1. Fundamentos (estrutura modular + multi-tenant)
2. Auth + RBAC básico
3. Cliente
4. OS MVP
5. Estoque básico
6. Auditoria
7. Veículos
8. Domain Events + Outbox
9. Multi-branch
10. Policy Engine

---

# 11. O Que NÃO Fazer no Início

- Não implementar policy engine avançado antes do produto validar mercado.
- Não implementar event sourcing completo sem volume real.
- Não implementar microservices prematuramente.

---

# 12. Métrica de Sucesso do MVP

O sistema está pronto para vender quando:

- Uma oficina pequena consegue operar sem planilha.
- Nenhum estoque fica negativo.
- Nenhuma OS entra em estado inválido.
- Nenhum usuário acessa dados de outro tenant.

Se isso for garantido, o core está sólido.

Escala vem depois.
