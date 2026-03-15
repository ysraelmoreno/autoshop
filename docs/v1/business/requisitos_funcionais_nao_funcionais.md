# Auto Core – Requisitos Funcionais e Não Funcionais

## 1. Visão Geral

Sistema SaaS multi-tenant para:

- Rede de concessionárias
- Oficinas mecânicas independentes
- Operações híbridas (venda de veículos + oficina)

Deve suportar desde operações com 1 usuário até redes com centenas de filiais.

---

# 2. Requisitos Funcionais (RF)

## 2.1 Multi-Tenant

RF-01: O sistema deve permitir múltiplos tenants isolados logicamente.
RF-02: Cada tenant pode possuir múltiplas filiais.
RF-03: Dados de tenants diferentes não podem ser acessíveis entre si.

---

## 2.2 Gestão de Usuários e Acesso

RF-04: O sistema deve permitir cadastro de usuários por tenant.
RF-05: O sistema deve suportar RBAC com hierarquia de papéis.
RF-06: O sistema deve permitir restrição por filial.
RF-07: O sistema deve permitir auditoria de ações sensíveis.

---

## 2.3 Gestão de Veículos (Concessionária)

RF-08: Permitir cadastro de veículos com VIN, modelo, marca, ano e status.
RF-09: Permitir controle de status (AVAILABLE, RESERVED, SOLD, BLOCKED).
RF-10: Permitir reserva de veículo.
RF-11: Permitir efetivação de venda.
RF-12: Impedir venda duplicada.
RF-13: Permitir registro de histórico de status.

---

## 2.4 Gestão de Estoque de Peças

RF-14: Permitir cadastro de peças com SKU.
RF-15: Permitir controle de estoque por filial.
RF-16: Permitir reserva de peças para Ordem de Serviço.
RF-17: Permitir baixa automática após aprovação/execução.
RF-18: Impedir estoque negativo.
RF-19: Permitir transferência entre filiais.

---

## 2.5 Ordem de Serviço (OS)

RF-20: Permitir criação de OS vinculada a cliente e veículo.
RF-21: Permitir inclusão de itens (peças e serviços).
RF-22: Permitir cálculo automático de totais.
RF-23: Permitir transição de status (DRAFT, APPROVED, IN_PROGRESS, COMPLETED, CANCELLED, PAID).
RF-24: Impedir transições inválidas.
RF-25: Permitir aprovação com controle de concorrência.
RF-26: Permitir cancelamento com lógica de compensação de estoque.

---

## 2.6 Clientes

RF-27: Permitir cadastro de clientes (PF e PJ).
RF-28: Permitir histórico de OS e compras por cliente.
RF-29: Permitir busca por documento (CPF/CNPJ) ou placa.

---

## 2.7 Financeiro Básico

RF-30: Permitir registro de pagamento de OS.
RF-31: Permitir registro de venda de veículo.
RF-32: Permitir exportação de relatórios financeiros básicos.

---

## 2.8 Auditoria e Histórico

RF-33: Registrar log de alterações críticas (estoque, venda, status OS).
RF-34: Permitir consulta de histórico por entidade.

---

## 2.9 Integrações Futuras

RF-35: Permitir integração via API REST.
RF-36: Permitir emissão de eventos de domínio.
RF-37: Suportar webhook por tenant.

---

# 3. Requisitos Não Funcionais (RNF)

## 3.1 Escalabilidade

RNF-01: Suportar crescimento horizontal da aplicação.
RNF-02: Suportar milhares de tenants simultâneos.
RNF-03: Permitir particionamento por tenant no banco.

---

## 3.2 Performance

RNF-04: Tempo médio de resposta inferior a 300ms para operações comuns.
RNF-05: Operações críticas de estoque devem ser transacionais.
RNF-06: Índices compostos por tenant_id devem existir em tabelas críticas.

---

## 3.3 Segurança

RNF-07: Isolamento rigoroso entre tenants.
RNF-08: Implementar RBAC obrigatório.
RNF-09: Suportar futura evolução para modelo híbrido RBAC + ABAC.
RNF-10: Logs de auditoria imutáveis.

---

## 3.4 Consistência de Dados

RNF-11: Controle de concorrência otimista obrigatório para Aggregates.
RNF-12: Operações críticas devem respeitar ACID.
RNF-13: Proibir estoque negativo em nível de banco.

---

## 3.5 Disponibilidade

RNF-14: Sistema deve suportar deploy sem downtime significativo.
RNF-15: Backup automatizado diário por tenant.

---

## 3.6 Observabilidade

RNF-16: Logs estruturados.
RNF-17: Métricas de uso por tenant.
RNF-18: Monitoramento de falhas de concorrência.

---

## 3.7 Usabilidade

RNF-19: Interface simples e moderna.
RNF-20: Dashboard com visão consolidada por filial.
RNF-21: Operações críticas devem ter feedback claro de erro.

---

# 4. Requisitos Estratégicos (Produto)

RS-01: O sistema deve permitir expansão para módulos adicionais.
RS-02: Arquitetura modular baseada em bounded contexts.
RS-03: Preparado para internacionalização futura.
RS-04: Permitir monetização por plano (feature flag por tenant).

---

# 5. Critérios de Qualidade

- Nenhuma venda duplicada.
- Nenhum estoque negativo.
- Nenhuma violação de isolamento multi-tenant.
- Nenhuma transição de estado inválida.

Se qualquer um desses ocorrer, o sistema falhou no core.

---

# 6. Observação Estratégica

Requisitos funcionais definem o que o sistema faz.
Requisitos não funcionais definem se ele sobrevive ao crescimento.

Ignorar os RNFs é a maneira mais rápida de criar dívida técnica estrutural.
