# AutoCore – Arquitetura Técnica do Policy Engine (v1)

## 1. Objetivo

Definir a arquitetura técnica do Policy Engine responsável por avaliar regras ABAC integradas ao modelo RBAC existente.

O engine deve:

- Ser desacoplado do domínio
- Ser reutilizável em múltiplos módulos
- Ser auditável
- Permitir extensão futura
- Evitar execução arbitrária de código

---

# 2. Princípios Arquiteturais

1. Policy Engine é infraestrutura, não domínio.
2. Nenhuma regra deve estar hardcoded no controller.
3. Avaliação deve ser determinística.
4. Sem uso de eval ou execução dinâmica insegura.
5. Suporte a auditoria de decisão.

---

# 3. Visão Geral da Arquitetura

Application Service
↓
AuthorizationService
↓
RBAC Validator
↓
Policy Engine
↓
Policy Repository
↓
Decision Object

---

# 4. Componentes Principais

## 4.1 AuthorizationService

Responsável por:

- Orquestrar RBAC + ABAC
- Construir AuthorizationContext
- Retornar decisão final

Interface:

authorize(request: AuthorizationRequest): AuthorizationDecision

---

## 4.2 RBACValidator

Responsável por:

- Validar se usuário possui permissão estrutural

Interface:

hasPermission(userId, permission, scope): boolean

Se retornar false → aborta fluxo.

---

## 4.3 PolicyEngine

Responsável por:

- Avaliar policies
- Aplicar precedência
- Gerar decisão final

Interface:

evaluate(context: AuthorizationContext): AuthorizationDecision

---

## 4.4 PolicyRepository

Responsável por:

- Carregar policies aplicáveis
- Filtrar por tenant
- Filtrar por recurso + ação

Interface:

findApplicable(tenantId, resource, action): Policy[]

---

## 4.5 ContextResolver

Responsável por:

- Carregar atributos do usuário
- Carregar atributos do recurso
- Montar contexto completo

Interface:

resolve(request): AuthorizationContext

---

## 4.6 ExpressionEvaluator

Responsável por:

- Avaliar expressões declarativas
- Interpretar DSL segura

Interface:

evaluate(expression: string, context: AuthorizationContext): boolean

Deve suportar:

- Operadores lógicos
- Comparações
- IN
- Operações numéricas
- Datas

---

# 5. Estrutura de Dados

## 5.1 AuthorizationRequest

- userId
- tenantId
- resource
- action
- resourceId (opcional)

---

## 5.2 AuthorizationContext

- user: UserAttributes
- resource: ResourceAttributes
- environment: EnvironmentAttributes

---

## 5.3 AuthorizationDecision

- allowed: boolean
- reason: string
- evaluatedPolicies: PolicyResult[]

---

## 5.4 PolicyResult

- policyId
- matched: boolean
- effect
- evaluationTime

---

# 6. Fluxo de Execução

1. Controller chama Application Service
2. Application Service chama AuthorizationService
3. RBACValidator valida permissão
4. ContextResolver carrega atributos necessários
5. PolicyRepository retorna policies aplicáveis
6. PolicyEngine avalia policies
7. Decision retorna para Application Service
8. Se allowed → executa use case

---

# 7. Precedência de Regras

1. DENY explícito sempre vence
2. ALLOW explícito permite
3. Ausência de ALLOW → negar por padrão

Fail-closed por padrão.

---

# 8. DSL de Policies

Formato declarativo restrito.

Exemplo:

resource.branchId IN user.branchIds AND
resource.status != "CANCELLED"

Regras:

- Sem execução de funções externas
- Sem acesso a banco
- Apenas leitura de atributos do contexto

---

# 9. Estratégia de Performance

- Cache de policies por tenant
- Cache opcional de decisões curtas
- Pré-carregamento seletivo de atributos
- Short-circuit em DENY

---

# 10. Auditoria

Toda decisão deve gerar log estruturado:

- userId
- tenantId
- resource
- action
- decision
- policies avaliadas
- timestamp

Possibilidade futura de:

- Tela de auditoria
- Simulador de autorização

---

# 11. Estratégia de Modularização (NestJS)

policy-engine.module
├── authorization.service
├── rbac.validator
├── policy.engine
├── policy.repository
├── context.resolver
├── expression.evaluator

Este módulo deve ser importado por módulos de domínio.

---

# 12. Riscos Técnicos

1. Complexidade excessiva prematura
2. Performance degradada por excesso de avaliação
3. Policies conflitantes
4. Dificuldade de debugging

Mitigações:

- Observabilidade forte
- Métricas de latência
- Testes unitários de policies
- Versionamento de regras

---

# 13. Evolução Futura

- Editor visual de policies
- Versionamento com rollback
- Policies por plano de assinatura
- Integração com OPA (Open Policy Agent)

---

# 14. Decisão Estratégica

Este Policy Engine deve ser:

- Simples o suficiente para manter
- Estruturado o suficiente para evoluir
- Independente do domínio
- Integrado ao RBAC como camada complementar

---

Versão: 1.0
