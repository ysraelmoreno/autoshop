# AutoCore – Evolução para Modelo Híbrido RBAC + ABAC (v1)

## 1. Objetivo

Este documento define a evolução do modelo atual de RBAC para um modelo híbrido RBAC + ABAC (Attribute-Based Access Control), preparado para cenários de alta complexidade organizacional.

A meta é:

- Manter simplicidade operacional inicial
- Permitir crescimento sem ruptura arquitetural
- Suportar regras condicionais avançadas
- Reduzir explosão de roles

---

# 2. Problema do RBAC Puro

RBAC puro funciona bem quando:

- As permissões são estáticas
- Não existem muitas variações por contexto
- As regras não dependem de atributos dinâmicos

Ele falha quando surgem requisitos como:

- Mecânico pode editar apenas ordens atribuídas a ele
- Gerente pode aprovar apenas OS até R$ 20.000
- Usuário só pode ver dados da própria branch, exceto se estiver cobrindo outra filial
- Financeiro pode visualizar relatórios apenas após fechamento mensal
- Usuário pode reabrir OS apenas dentro de 48h

Resolver isso apenas com roles leva a:

- Proliferação de papéis
- Complexidade exponencial
- Dificuldade de manutenção

---

# 3. Modelo Híbrido Proposto

Autorização será composta por duas camadas:

1. RBAC → Permissão estrutural
2. ABAC → Política condicional baseada em atributos

Decisão final = RBAC permite E políticas ABAC satisfeitas

---

# 4. Estrutura do Modelo

## 4.1 Camada RBAC (Base)

Responsável por:

- Definir acesso estrutural a recursos
- Determinar quais ações são possíveis
- Garantir isolamento por tenant

Exemplo:
serviceOrder.update
financial.read
inventory.create

Se RBAC negar → requisição é negada imediatamente.

---

## 4.2 Camada ABAC (Policies)

Após validação RBAC, as políticas são avaliadas.

As políticas são regras baseadas em atributos:

Tipos de atributos:

### Atributos do Usuário

- user.id
- user.role
- user.branchIds
- user.plan
- user.createdAt

### Atributos do Recurso

- resource.branchId
- resource.ownerId
- resource.status
- resource.amount
- resource.createdAt

### Atributos do Contexto

- currentTime
- request.ip
- environment

---

# 5. Modelo de Policy

Policy

- id
- tenantId (nullable para global)
- resource
- action
- condition (expressão lógica)
- effect (ALLOW | DENY)
- priority

Exemplo de condition:

resource.ownerId == user.id

resource.amount <= 20000

resource.branchId IN user.branchIds

currentTime - resource.createdAt <= 48h

---

# 6. Estratégia de Avaliação

Fluxo de autorização:

1. Validar Tenant
2. Validar RBAC
3. Carregar policies aplicáveis ao recurso/ação
4. Avaliar policies por prioridade
5. Aplicar regra:
   - DENY explícito tem precedência
   - Se existir ALLOW compatível → permitir
   - Caso contrário → negar

---

# 7. Exemplos Reais

## 7.1 Mecânico só pode editar ordens atribuídas

RBAC:
serviceOrder.update

Policy:
resource.assignedMechanicId == user.id

---

## 7.2 Gerente só pode aprovar OS até limite financeiro

RBAC:
serviceOrder.approve

Policy:
resource.estimatedValue <= user.approvalLimit

---

## 7.3 Restrição temporal para reabertura

RBAC:
serviceOrder.update

Policy:
resource.status == COMPLETED AND
(currentTime - resource.closedAt) <= 48h

---

# 8. Arquitetura Técnica

## 8.1 Policy Engine

Componente isolado responsável por:

- Avaliar expressões
- Resolver atributos
- Executar decisão final

Não deve estar dentro do controller.
Deve estar na camada de Application Service.

---

## 8.2 DSL de Policies

Recomenda-se:

- Expressões declarativas
- Sem código arbitrário
- Parser seguro

Exemplo sintaxe:

"resource.branchId IN user.branchIds"

Evitar:

- Execução dinâmica de código
- Avaliação via eval

---

# 9. Estratégia de Persistência

Policies podem ser:

- Globais da plataforma
- Específicas por tenant
- Específicas por plano

Cache por tenant é obrigatório.

---

# 10. Performance

Riscos:

- Avaliação excessiva de policies
- Query duplicada para carregar atributos

Mitigações:

- Pré-carregar atributos necessários
- Avaliação in-memory
- Cache de policies
- Short-circuit em DENY

---

# 11. Estratégia de Evolução

Fase 1 – RBAC puro (MVP)
Fase 2 – Introduzir Policy Engine
Fase 3 – Permitir policies customizáveis por Tenant
Fase 4 – Auditoria de decisões de autorização

---

# 12. Riscos Arquiteturais

- Complexidade excessiva prematura
- Policies mal definidas causando bloqueios inesperados
- Dificuldade de debug

Mitigações:

- Logs estruturados de decisão
- Ferramenta interna de simulação de autorização
- Versionamento de policies

---

# 13. Decisão Estratégica

RBAC define "quem pode tentar".
ABAC define "em quais condições pode realmente executar".

Separar claramente essas responsabilidades evita:

- Explosão de roles
- Regras escondidas em código
- Inconsistência entre módulos

---

Versão: 1.0
