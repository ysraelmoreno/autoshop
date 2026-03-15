# AutoCore – Modelo de Domínio (v1)

## 1. Visão Estratégica

AutoCore é um SaaS multi-tenant para gestão de concessionárias e oficinas mecânicas, projetado para operar desde uma oficina com 1 usuário até redes com múltiplas filiais e centenas de colaboradores.

O sistema deve suportar:

- Hierarquia organizacional
- RBAC (Role-Based Access Control)
- Isolamento completo entre tenants
- Escalabilidade horizontal
- Modularidade por bounded context

---

# 2. Hierarquia Organizacional

## 2.1 Estrutura

Tenant (Organização Raiz)
├── Business Unit (Opcional – Rede / Marca)
│ ├── Branch (Filial / Oficina Física)
│ ├── Department (Opcional)
│ │ ├── User

### Definições

**Tenant**

- Representa a entidade contratante do SaaS.
- Pode ser uma oficina única ou uma rede nacional.
- Possui plano, billing e configurações globais.

**Business Unit**

- Agrupamento lógico (ex: marca específica da concessionária).
- Opcional para oficinas pequenas.

**Branch**

- Unidade física onde operações acontecem.
- Estoque, ordens e financeiro são vinculados à Branch.

**User**

- Pertence a um Tenant.
- Pode ter permissões em múltiplas Branches.

---

# 3. Bounded Contexts

O sistema é dividido nos seguintes contextos:

1. Identity & Access
2. Organization Management
3. Inventory Management
4. Service Order Management
5. Customer Management
6. Parts & Supplies
7. Financial Management
8. Reporting & Analytics
9. Notification System

Cada contexto deve ser modular e independente.

---

# 4. Identity & Access (RBAC)

## 4.1 Entidades

### User

- id
- tenantId
- email
- passwordHash
- status (ACTIVE, SUSPENDED)

### Role

- id
- tenantId
- name (Admin, Manager, Mechanic, Attendant)

### Permission

- id
- key (inventory.read, serviceOrder.create, financial.view)

### RolePermission

- roleId
- permissionId

### UserRole

- userId
- roleId
- branchScope (nullable)

## 4.2 Características

- RBAC com escopo por Branch.
- Possibilidade de roles globais (Tenant-level).
- Permissões configuráveis por Tenant.

---

# 5. Organization Management

## Entidades

### Tenant

- id
- name
- plan
- status
- createdAt

### BusinessUnit

- id
- tenantId
- name

### Branch

- id
- tenantId
- businessUnitId (nullable)
- name
- address
- active

---

# 6. Inventory Management (Veículos)

## Entidades

### Vehicle

- id
- tenantId
- branchId
- plate
- brand
- model
- year
- mileage
- purchaseValue
- saleValue
- status (AVAILABLE, RESERVED, SOLD)

### VehicleHistory

- id
- vehicleId
- eventType
- description
- timestamp

Regra importante:

- Veículo pertence a uma única Branch.

---

# 7. Service Order Management

## Entidades

### ServiceOrder

- id
- tenantId
- branchId
- customerId
- vehicleId
- status (OPEN, DIAGNOSIS, WAITING_PART, IN_PROGRESS, COMPLETED, CANCELED)
- priority (LOW, MEDIUM, HIGH)
- openedAt
- closedAt
- estimatedValue
- finalValue

### ServiceItem

- id
- serviceOrderId
- description
- laborCost
- partsCost

### ServiceTimelineEvent

- id
- serviceOrderId
- type
- createdAt
- createdBy

Regras:

- OS só pode ser criada em uma Branch.
- Alteração de status deve gerar evento.

---

# 8. Customer Management

### Customer

- id
- tenantId
- name
- document
- phone
- email
- createdAt

### CustomerVehicle

- id
- customerId
- vehicleId (nullable se veículo externo)

---

# 9. Parts & Supplies

### Part

- id
- tenantId
- branchId
- name
- sku
- quantity
- minimumStock
- unitCost

### StockMovement

- id
- partId
- type (IN, OUT)
- quantity
- referenceType (SERVICE_ORDER, MANUAL)
- referenceId
- createdAt

Regra:

- Movimentação sempre gera histórico.

---

# 10. Financial Management

### FinancialEntry

- id
- tenantId
- branchId
- type (INCOME, EXPENSE)
- category
- referenceType (SERVICE_ORDER, VEHICLE_SALE, MANUAL)
- referenceId
- amount
- createdAt

### Invoice

- id
- serviceOrderId
- issuedAt
- totalAmount

Regra:

- Faturamento pode ser derivado automaticamente da OS.

---

# 11. Reporting & Analytics

Não possui agregados próprios.
Consome dados dos demais contextos.

Deve utilizar:

- Projeções
- Views materializadas
- Cache

---

# 12. Regras Multi-Tenant

1. Todas as entidades possuem tenantId.
2. Nenhuma query pode acessar dados fora do tenant.
3. Indexação obrigatória por tenantId.
4. Possibilidade futura de isolamento por banco.

---

# 13. Escalabilidade

- Arquitetura modular monolith inicialmente.
- Separação por módulos NestJS.
- Possível extração futura para microservices por contexto.
- Event-driven interno (Domain Events).

---

# 14. Decisões Arquiteturais Críticas

1. Soft delete em entidades principais.
2. Auditoria obrigatória em OS, Financeiro e Estoque.
3. Permissões baseadas em feature flags por plano.
4. Cache por tenant.

---

# 15. Evoluções Futuras

- CRM avançado
- Integração com Detran
- Integração com fornecedores de peças
- Controle de mecânicos por produtividade
- App mobile para mecânicos
- API pública para integrações

---

# Conclusão

O modelo foi projetado para:

- Suportar crescimento vertical e horizontal
- Evitar acoplamento entre contextos
- Permitir evolução incremental
- Sustentar RBAC robusto
- Garantir isolamento multi-tenant

Versão: 1.0
