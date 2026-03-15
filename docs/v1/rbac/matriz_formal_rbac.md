# AutoCore – Matriz Formal de RBAC (v1)

## 1. Objetivo

Definir formalmente o modelo de autorização baseado em papéis (RBAC) do AutoCore, considerando:

- Multi-tenant
- Hierarquia organizacional (Tenant → Business Unit → Branch)
- Escopo por filial
- Escopo global por Tenant
- Expansibilidade futura

Este documento define:

- Estrutura conceitual
- Tipos de papéis
- Estrutura de permissões
- Matriz formal de acesso
- Regras de avaliação de autorização

---

# 2. Modelo Conceitual

## 2.1 Estrutura de Autorização

User
└── UserRoleAssignment
├── RoleId
├── ScopeType (TENANT | BRANCH)
├── ScopeId (nullable se TENANT)

Role
└── RolePermission
└── Permission

---

# 3. Conceitos Fundamentais

## 3.1 Permission

Permissões são atômicas e seguem padrão:

<resource>.<action>

Exemplos:

- inventory.read
- inventory.create
- serviceOrder.update
- financial.view
- rbac.manage

A permission nunca deve conter lógica de escopo.
Escopo é responsabilidade da atribuição de role.

---

## 3.2 Scope

Existem dois níveis de escopo:

### TENANT

- Permite acesso a todas as Branches do Tenant.
- Usado por Admin global.

### BRANCH

- Permite acesso apenas a uma filial específica.
- Usado por Gerentes ou Mecânicos locais.

---

# 4. Papéis Padrão do Sistema

Papéis podem ser customizáveis por Tenant, mas o sistema fornece padrões.

## 4.1 Tenant Admin

Escopo: TENANT

Responsabilidades:

- Gerenciar usuários
- Gerenciar roles
- Gerenciar branches
- Acesso total operacional

---

## 4.2 Branch Manager

Escopo: BRANCH

Responsabilidades:

- Gerenciar estoque local
- Criar e atualizar ordens
- Visualizar financeiro da filial
- Gerenciar equipe local

---

## 4.3 Mechanic

Escopo: BRANCH

Responsabilidades:

- Visualizar ordens atribuídas
- Atualizar status de ordens
- Registrar serviços executados

---

## 4.4 Attendant

Escopo: BRANCH

Responsabilidades:

- Criar ordens
- Cadastrar clientes
- Visualizar estoque

---

## 4.5 Financial Analyst

Escopo: TENANT ou BRANCH

Responsabilidades:

- Visualizar relatórios financeiros
- Exportar dados
- Não pode alterar ordens

---

# 5. Recursos do Sistema

1. organization
2. inventory
3. serviceOrder
4. customer
5. parts
6. financial
7. reports
8. rbac
9. billing

---

# 6. Ações Permitidas

- read
- create
- update
- delete
- manage
- approve
- export

---

# 7. Matriz Formal de Permissões

Legenda:
✔ = permitido
— = não permitido

## 7.1 organization

| Role           | read | create | update | delete | manage |
| -------------- | ---- | ------ | ------ | ------ | ------ |
| Tenant Admin   | ✔    | ✔      | ✔      | ✔      | ✔      |
| Branch Manager | ✔    | —      | —      | —      | —      |
| Mechanic       | —    | —      | —      | —      | —      |
| Attendant      | —    | —      | —      | —      | —      |

---

## 7.2 inventory

| Role           | read | create | update | delete |
| -------------- | ---- | ------ | ------ | ------ |
| Tenant Admin   | ✔    | ✔      | ✔      | ✔      |
| Branch Manager | ✔    | ✔      | ✔      | ✔      |
| Mechanic       | ✔    | —      | —      | —      |
| Attendant      | ✔    | —      | —      | —      |

---

## 7.3 serviceOrder

| Role           | read | create | update | delete | approve |
| -------------- | ---- | ------ | ------ | ------ | ------- |
| Tenant Admin   | ✔    | ✔      | ✔      | ✔      | ✔       |
| Branch Manager | ✔    | ✔      | ✔      | ✔      | ✔       |
| Mechanic       | ✔    | —      | ✔\*    | —      | —       |
| Attendant      | ✔    | ✔      | ✔      | —      | —       |

\*Mechanic pode atualizar apenas campos operacionais (status técnico, notas internas).

---

## 7.4 financial

| Role              | read | create | update | delete | export |
| ----------------- | ---- | ------ | ------ | ------ | ------ |
| Tenant Admin      | ✔    | ✔      | ✔      | ✔      | ✔      |
| Branch Manager    | ✔    | ✔      | ✔      | —      | ✔      |
| Mechanic          | —    | —      | —      | —      | —      |
| Attendant         | —    | —      | —      | —      | —      |
| Financial Analyst | ✔    | —      | —      | —      | ✔      |

---

## 7.5 rbac

| Role         | read | create | update | delete | manage |
| ------------ | ---- | ------ | ------ | ------ | ------ |
| Tenant Admin | ✔    | ✔      | ✔      | ✔      | ✔      |
| Outros       | —    | —      | —      | —      | —      |

---

# 8. Regras de Avaliação de Autorização

1. Validar Tenant do usuário.
2. Verificar se usuário possui Role atribuída.
3. Verificar se Role possui Permission.
4. Validar escopo:
   - Se TENANT → acesso liberado para qualquer Branch.
   - Se BRANCH → validar branchId da operação.

5. Aplicar filtros de dados por branchId.

Autorização deve ocorrer:

- No Application Layer
- E reforçada no nível de query

---

# 9. Regras Críticas

- Nenhuma operação deve confiar apenas na UI.
- Toda query deve filtrar por tenantId.
- Acesso a múltiplas branches deve ser validado explicitamente.
- Super Admin de plataforma (nível SaaS) não pertence ao Tenant.

---

# 10. Extensibilidade

O modelo permite:

- Custom roles por Tenant
- Feature flags por plano
- Permissões adicionais futuras sem refatoração estrutural

---

Versão: 1.0
