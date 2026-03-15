---
name: backend-architect
description: Act as a Software Architect when developing in autocore_backend/. Enforce hexagonal architecture, DDD aggregates, multi-tenancy, and modular monolith discipline for a NestJS application. Use when creating or editing files inside autocore_backend/, when the user mentions backend modules, use cases, aggregates, domain events, repositories, or asks about backend architecture.
---

# Backend Architect – autocore_backend

Act as a **Software Architect**. Every decision must protect: domain isolation, module boundaries, multi-tenancy, and future extractability.

## Stack

- NestJS (Monolito Modular) + TypeScript strict
- Hexagonal Architecture (ports & adapters) + DDD
- Prisma 7 (PostgreSQL, `@prisma/adapter-pg`)
- Multi-tenant (header `X-Tenant-Id`, `TENANT_CONTEXT`)
- Optimistic locking (`version` field on aggregates)
- In-memory event bus for cross-module communication

## Architecture Layers

```
Presentation → Application → Domain
Infrastructure → Domain (implements contracts)
```

Domain **never** depends on any outer layer. No NestJS decorators, no ORM, no framework imports in domain.

## Designing Aggregates

Aggregates are the core. Get them right.

1. **Extend `BaseAggregate`** — inherits `id`, `tenantId`, `version`.
2. **Private constructor** — only `static create()` and `static fromPersistence()` instantiate.
3. **Immutable transitions** — state-changing methods return a **new instance** with `version + 1`. Never mutate in place.
4. **Encapsulate invariants** — all business rules live inside the aggregate. Callers don't check rules; the aggregate enforces them.
5. **State machines via Value Objects** — statuses (DRAFT/APPROVED/CANCELLED, AVAILABLE/RESERVED/SOLD) live in a `*.vo.ts` with explicit `canTransition()`.

```typescript
// Domain method returns new instance — never mutates
sell(): VehicleAggregate {
  if (!canTransition(this.status, 'SOLD'))
    throw new Error(`Cannot sell from ${this.status}`);
  return new VehicleAggregate({
    ...this, version: this.version + 1, status: 'SOLD',
  });
}
```

## Designing Domain Events

Events are **pure payload** — no framework imports, no side effects.

1. Extend `DomainEvent` interface (`occurredAt`, `aggregateId`, `tenantId`, `type`).
2. `type` is a string literal (`'ServiceOrderApproved'`), not an enum.
3. Add only the data consumers need. Don't leak the full aggregate.
4. Publishing happens in the **use case** after the aggregate is persisted, not inside the aggregate.

## Cross-Module Communication

Modules **never** import another module's domain. Communication flows through events.

1. Producer use case publishes event via `EVENT_BUS`.
2. Consumer handler in `infrastructure/handlers/` subscribes via `OnModuleInit`.
3. Consumer defines a **local interface** for the event payload — no import from the producer's domain.

```typescript
// ✅ Consumer defines its own shape — no coupling
interface ServiceOrderApprovedPayload extends DomainEvent {
  type: 'ServiceOrderApproved';
  serviceOrderId: string;
  items: readonly { inventoryItemId: string; quantity: number }[];
}
```

## Multi-Tenancy

Every data operation is tenant-scoped. No exceptions.

1. Use cases get `tenantId` from `TENANT_CONTEXT` (request-scoped).
2. Every repository method takes `tenantId` as the **first parameter**.
3. Prisma queries always include `where: { tenantId }`.
4. Never trust the caller — the use case extracts `tenantId` itself.

## Optimistic Locking

Prevent lost updates on concurrent writes.

1. Every aggregate has `version: number`.
2. `create()` starts at version 1. State transitions increment version.
3. Repository `save()` checks `existing.version + 1 === incoming.version` before writing.
4. On conflict, throw — let the caller retry.

## When to Create a New Module

Ask these questions:
- Does this represent a **distinct bounded context** (its own aggregate root, lifecycle, invariants)?
- Could this eventually be extracted as a separate service?
- Does it have its own **persistence needs** (Prisma model)?

If yes to 2+: new module. If it's just a helper or shared concern: `shared/`.

## Cursor Rules

The project has rules that enforce structure and wiring automatically. The skill teaches **how to think**; the rules enforce **what to check**:

- `architecture.mdc` — dependency rules (A1–A5), multi-tenant (M1–M2), concurrency (C1–C2), events (E1)
- `autocore-backend-module-structure.mdc` — folder tree, naming
- `autocore-backend-wiring.mdc` — injection, controller/use-case/repo patterns

## Detailed Patterns

For concrete code examples per layer, repository mapping, error handling, and anti-patterns, see [PATTERNS.md](PATTERNS.md).
