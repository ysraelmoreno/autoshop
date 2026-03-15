# Auto Core – Arquitetura Base NestJS (Monolito Modular)

## 1. Objetivo

Definir uma arquitetura base sólida para um Monolito Modular em NestJS, alinhada com:

- DDD (Domain-Driven Design)
- Bounded Contexts
- Separação clara entre domínio e infraestrutura
- Multi-tenant
- RBAC + futura evolução para Policy Engine

Sem acoplamento prematuro a microserviços.

---

# 2. Problema da Estrutura Atual

Estrutura atual proposta:

src/
modules/
service-order/
domain/
entity/
order.entity.ts
service-order.repository.ts
services/
usecases/
create-order.usecase.ts
delete-order.usecase.ts
service-order.service.ts
service-order.module.ts

Problemas:

1. Repository dentro de domain → viola separação (repository é contrato no domínio, implementação é infra).
2. services/ mistura Application e Domain.
3. Há separação explícita de adapters (in/out) — corrigido com `application/ports/in` e `application/ports/out`.
4. service-order.service.ts tende a virar "God Service".
5. Falta boundary explícita de Application Layer.

Isso escala mal quando o sistema cresce.

---

# 3. Estrutura Recomendada (Hexagonal + DDD)

src/
modules/
service-order/
service-order.module.ts

```
  application/
    ports/
      in/                    # Portas primárias (driving): como a aplicação é chamada
      out/                   # Portas secundárias (driven): do que a aplicação depende
    use-cases/
      create-service-order.usecase.ts
      approve-service-order.usecase.ts
      cancel-service-order.usecase.ts
    dto/
    mappers/

  domain/
    aggregates/
      service-order.aggregate.ts
    entities/
    value-objects/
    events/
    repositories/
      service-order.repository.interface.ts
    services/

  infrastructure/
    persistence/
      service-order.repository.ts
      service-order.orm-entity.ts
    messaging/
    policies/

  presentation/
    http/
      service-order.controller.ts
    graphql/ (opcional)
```

Separação clara:

Domain → Regras de negócio puras
Application → Orquestração de casos de uso
Infrastructure → Banco, filas, integrações
Presentation → HTTP/REST

---

# 4. Camadas Definidas

====================================
4.1 Domain Layer
================

Contém:

- Aggregate Root
- Entidades
- Value Objects
- Domain Events
- Interfaces de Repositório
- Domain Services

Regras:

- NÃO depende de NestJS
- NÃO depende de ORM
- Não usa decorators de framework
- Código 100% testável isoladamente

====================================
4.2 Application Layer
=====================

Responsável por:

- Executar casos de uso
- Controlar transações
- Publicar Domain Events
- Chamar repositórios (interfaces)

UseCase é a unidade central.

Cada arquivo deve representar uma intenção clara:

create-service-order.usecase.ts
approve-service-order.usecase.ts

====================================
4.3 Infrastructure Layer
========================

Implementações concretas:

- TypeORM/Prisma repository
- Outbox implementation
- Event publisher
- Policy evaluator

Aqui sim usamos NestJS decorators.

====================================
4.4 Presentation Layer
======================

Controllers finos.

Responsabilidade:

- Validar DTO
- Chamar UseCase
- Mapear resposta

Controller não contém regra de negócio.

====================================
4.5 Portas In e Out (Hexagonal)
====================================

Cada módulo deve ter separação explícita entre **portas de entrada (in)** e **portas de saída (out)** dentro da camada Application.

**Portas In (primárias / driving)**

- Ficam em `application/ports/in/`.
- Definem **como a aplicação é chamada** pelo mundo externo (HTTP, CLI, eventos, etc.).
- São interfaces dos casos de uso expostos: por exemplo `ILoginUseCase`, `ICreateServiceOrderUseCase`.
- A **Presentation** (controller, adapter HTTP) depende apenas dessas interfaces e injeta via token (ex.: `LOGIN_USE_CASE`).
- As implementações concretas ficam em `application/use-cases/`.

**Portas Out (secundárias / driven)**

- Ficam em `application/ports/out/`.
- Definem **do que a aplicação depende** para executar: repositórios (se não estiverem no domain), serviços externos (e-mail, token, hasher, policy evaluator).
- São implementadas pela **Infrastructure** (ex.: `JwtTokenService` implementa `ITokenService`, `BcryptPasswordHasher` implementa `IPasswordHasher`).
- Os use cases dependem dessas interfaces, nunca das implementações concretas.

**Regras**

- Controller **não** importa classes de use case diretamente; injeta a porta in (interface) via token.
- Use case **não** importa implementações de infra; recebe portas out por injeção.
- Repositórios podem continuar no **domain** (interfaces em `domain/repositories/`); outros contratos de infra (token, hasher, etc.) ficam em `application/ports/out/`.

Estrutura esperada:

application/
ports/
in/
login.usecase.port.ts # ILoginUseCase
create-service-order.usecase.port.ts
out/
password-hasher.interface.ts
token-service.interface.ts
policy-evaluator.interface.ts
use-cases/
dto/
constants.ts # tokens de injeção (LOGIN_USE_CASE, etc.)

---

# 5. Service-Order Module Refatorado (Exemplo Completo)

service-order/
service-order.module.ts

application/
ports/
in/
out/
use-cases/
create-service-order.usecase.ts
approve-service-order.usecase.ts
cancel-service-order.usecase.ts
dto/
create-service-order.dto.ts

domain/
aggregates/
service-order.aggregate.ts
value-objects/
service-order-status.vo.ts
events/
service-order-approved.event.ts
repositories/
service-order.repository.interface.ts

infrastructure/
persistence/
prisma-service-order.repository.ts
prisma-service-order.mapper.ts

presentation/
http/
service-order.controller.ts

---

# 6. Regras Estruturais Obrigatórias

1. Domain nunca importa Infrastructure.
2. Application só depende de Domain.
3. Infrastructure implementa interfaces do Domain e as portas out da Application.
4. Presentation depende apenas das portas in (interfaces de use case); não importa classes concretas de use case nem de infrastructure.
5. Use cases dependem de portas out (interfaces); implementações ficam na Infrastructure.

Fluxo correto:

Controller → Porta In (ILoginUseCase) → UseCase → Aggregate / Portas Out (ITokenService, etc.)
↓
Infra implementa portas out

---

# 7. Multi-Tenant na Arquitetura

Opções recomendadas:

- TenantContext Provider (Request Scoped)
- Middleware que injeta tenantId
- Repository sempre recebe tenantId

Nunca confiar apenas em filtro global.

---

# 8. Cross-Module Communication

Evitar:

service-order chamando diretamente inventory repository.

Correto:

- Domain Event
- Application Service
- Interface compartilhada

Ou criar módulo compartilhado de contratos.

---

# 9. Shared Kernel

src/
shared/
domain/
base-aggregate.ts
domain-event.ts
application/
base-usecase.ts
infrastructure/
database/
outbox/

Shared não deve virar dumping ground.

---

# 10. Anti-Patterns a Evitar

- Services gigantes com 2k linhas
- Repositórios misturando regra de negócio
- Controllers orquestrando lógica
- Módulo dependendo de outro via import direto de infra
- Circular dependencies

---

# 11. Evolução Natural

Quando escalar:

1. Separar banco por tenant (se necessário)
2. Extrair módulo pesado para microserviço
3. Manter contratos estáveis

Se a arquitetura modular estiver correta, extrair será trivial.

---

# 12. Conclusão Estratégica

Monolito modular bem estruturado:

- Reduz complexidade operacional
- Permite evolução incremental
- Mantém fronteiras claras
- Facilita extração futura

A diferença entre "monolito bagunçado" e "monolito estratégico" é disciplina arquitetural.

Se você mantiver as fronteiras de contexto firmes, você terá poder de escalar sem reescrever o sistema.

---

# 13. Contratos Explícitos Entre Módulos

Em um monolito modular, módulos não devem depender diretamente da implementação interna de outros módulos.

Objetivo:

- Reduzir acoplamento
- Permitir extração futura para microserviço
- Tornar dependências explícitas e controladas

## 13.1 Estratégia de Contratos

Cada módulo expõe apenas:

- Interfaces públicas (Application Contracts)
- DTOs de comunicação
- Eventos de domínio publicados

Estrutura recomendada:

service-order/
contracts/
service-order.public.interface.ts
service-order.events.ts

inventory/
contracts/
inventory.public.interface.ts

## 13.2 Tipos de Contratos

1. Application Service Interface

Exemplo:

export interface InventoryReservationService {
reserve(command: ReserveInventoryCommand): Promise<void>
}

O módulo service-order depende apenas dessa interface.
A implementação concreta vive no módulo inventory.

2. Domain Events

ServiceOrderApproved
InventoryReserved

Eventos funcionam como fronteira assíncrona.

3. Anti-Corruption Layer (ACL)

Se um módulo precisar traduzir modelos externos:

- Criar mapper específico
- Nunca reutilizar aggregate interno de outro módulo

## 13.3 Regra Arquitetural

Um módulo só pode depender de:

- shared/
- contracts públicos de outro módulo

Nunca importar diretamente infrastructure ou aggregates de outro contexto.

---

# 14. Modelagem de Transações Distribuídas Futuras

Mesmo em monolito, devemos projetar como se os módulos pudessem se tornar serviços independentes.

Objetivo:

- Evitar transações ACID cross-module
- Permitir evolução para arquitetura orientada a eventos

## 14.1 Regra Fundamental

Nunca atualizar dois aggregates de bounded contexts diferentes dentro da mesma transação.

Errado:

BEGIN
update service_order
update inventory
COMMIT

Isso cria acoplamento transacional.

## 14.2 Modelo Correto: Saga + Eventos

Fluxo exemplo:

1. ServiceOrder é aprovado
2. Publica ServiceOrderApproved
3. Inventory module consome evento
4. Reserva estoque
5. Publica InventoryReserved ou InventoryReservationFailed
6. ServiceOrder reage se necessário

## 14.3 Implementação Técnica no Monolito

Mesmo sendo monolito:

- Usar Outbox Pattern
- Processar eventos internamente via Event Bus
- Persistir evento antes de publicar

Estrutura sugerida:

shared/
infrastructure/
outbox/
event-bus/

## 14.4 Garantias Necessárias

- Idempotência em handlers
- Retry com backoff
- Dead-letter para falhas críticas

## 14.5 Preparação para Extração Futura

Se amanhã inventory virar microserviço:

- Contratos já existem
- Eventos já estão versionados
- Comunicação já é assíncrona

A única mudança será trocar EventBus interno por broker externo.

---

# 15. Conclusão Estratégica Expandida

Monolito modular não significa acoplamento transacional.

Se você:

- Define contratos explícitos
- Evita dependências internas diretas
- Modela fluxos como Sagas
- Usa eventos como fronteira

Você constrói um monolito que pode evoluir sem reescrita estrutural.

Arquitetura madura não é sobre microserviços.

É sobre fronteiras bem definidas.
