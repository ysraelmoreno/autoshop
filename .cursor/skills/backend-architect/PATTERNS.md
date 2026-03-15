# Backend Patterns – autocore_backend

## 1. Aggregate Design

### Private constructor + factory methods

```typescript
export class VehicleAggregate extends BaseAggregate {
  readonly plate: string;
  readonly status: VehicleStatusValue;

  // Only accessible via static factories
  private constructor(props: { id: string; tenantId: string; version: number; plate: string; status: VehicleStatusValue }) {
    super(props);
    this.plate = props.plate;
    this.status = props.status;
  }

  // Creation with invariants
  static create(props: { id: string; tenantId: string; version: number; plate: string }): VehicleAggregate {
    if (!props.plate.trim()) throw new Error('Plate is required');
    return new VehicleAggregate({ ...props, plate: props.plate.trim().toUpperCase(), status: 'AVAILABLE' });
  }

  // Rehydration from DB — no validation, trusts persisted state
  static fromPersistence(props: { id: string; tenantId: string; version: number; plate: string; status: VehicleStatusValue }): VehicleAggregate {
    return new VehicleAggregate(props);
  }
}
```

### State machine via Value Object

```typescript
// vehicle-status.vo.ts
export const VEHICLE_STATUSES = ['AVAILABLE', 'RESERVED', 'SOLD'] as const;
export type VehicleStatusValue = (typeof VEHICLE_STATUSES)[number];

const TRANSITIONS: Record<VehicleStatusValue, VehicleStatusValue[]> = {
  AVAILABLE: ['RESERVED', 'SOLD'],
  RESERVED: ['AVAILABLE', 'SOLD'],
  SOLD: [],
};

export function canTransition(from: VehicleStatusValue, to: VehicleStatusValue): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}
```

---

## 2. Use Case Pattern

```typescript
@Injectable()
export class CreateVehicleUseCase implements ICreateVehicleUseCase {
  constructor(
    @Inject(TENANT_CONTEXT) private readonly tenantContext: ITenantContext,
    @Inject(VEHICLE_REPOSITORY) private readonly repository: IVehicleRepository,
  ) {}

  async execute(dto: CreateVehicleDto): Promise<VehicleResponseDto | null> {
    const tenantId = this.tenantContext.getTenantId();      // 1. Get tenant
    const existing = await this.repository.findByPlate(tenantId, dto.plate); // 2. Check uniqueness
    if (existing) return null;
    const vehicle = VehicleAggregate.create({               // 3. Domain logic
      id: randomUUID(), tenantId, version: 1, plate: dto.plate,
    });
    await this.repository.save(tenantId, vehicle);          // 4. Persist
    return toVehicleResponse(vehicle);                      // 5. Map to DTO
  }
}
```

Key pattern:
1. Extract `tenantId` from context
2. Load/validate via repository
3. Delegate business logic to aggregate
4. Persist the result
5. Map aggregate to response DTO via mapper

### Use case with event publishing

```typescript
async execute(id: string): Promise<VehicleResponseDto | null> {
  const tenantId = this.tenantContext.getTenantId();
  const vehicle = await this.repository.findById(tenantId, id);
  if (!vehicle) return null;
  const sold = vehicle.sell();                              // Domain transition
  await this.repository.save(tenantId, sold);               // Persist first
  const event: VehicleSoldEvent = {                         // Then publish
    type: 'VehicleSold', occurredAt: new Date(),
    aggregateId: sold.id, tenantId, vehicleId: sold.id, plate: sold.plate,
  };
  await this.eventBus.publish(event);
  return toVehicleResponse(sold);
}
```

**Persist before publish.** If persistence fails, no event is emitted. This avoids ghost events.

---

## 3. Repository Implementation

### Mapping: Prisma row → Aggregate

```typescript
function toAggregate(row: {
  id: string; tenantId: string; version: number;
  plate: string; description: string | null; status: string;
}): VehicleAggregate {
  return VehicleAggregate.fromPersistence({
    ...row, description: row.description ?? null,
    status: row.status as VehicleStatusValue,
  });
}
```

### Optimistic locking in save

```typescript
async save(tenantId: string, vehicle: VehicleAggregate): Promise<void> {
  const existing = await this.prisma.vehicle.findFirst({ where: { id: vehicle.id, tenantId } });
  if (existing && vehicle.version !== existing.version + 1 && vehicle.version !== 1) {
    throw new Error('Optimistic locking: version conflict');
  }
  await this.prisma.vehicle.upsert({
    where: { id: vehicle.id },
    create: { id: vehicle.id, tenantId, version: vehicle.version, plate: vehicle.plate, status: vehicle.status },
    update: { version: vehicle.version, plate: vehicle.plate, status: vehicle.status },
  });
}
```

### Always filter by tenantId

```typescript
// ❌ BAD — leaks data across tenants
await this.prisma.vehicle.findFirst({ where: { id } });

// ✅ GOOD
await this.prisma.vehicle.findFirst({ where: { id, tenantId } });
```

---

## 4. Event Handler (Cross-Module)

```typescript
@Injectable()
export class ReserveInventoryOnServiceOrderApprovedHandler implements OnModuleInit {
  private readonly processed = new Set<string>();

  constructor(
    @Inject(EVENT_BUS) private readonly eventBus: IEventBus,
    @Inject(INVENTORY_ITEM_REPOSITORY) private readonly repository: IInventoryItemRepository,
  ) {}

  onModuleInit(): void {
    this.eventBus.subscribe('ServiceOrderApproved', (e) => this.handle(e));
  }

  private async handle(event: DomainEvent): Promise<void> {
    // Idempotency guard
    const key = `${event.tenantId}:${(event as any).serviceOrderId}`;
    if (this.processed.has(key)) return;

    // Process, then mark as processed
    // ...
    this.processed.add(key);
  }
}
```

Key rules:
- Define a **local interface** for the consumed event (no import from producer domain)
- Implement **idempotency** (Set, DB check, or idempotency key)
- Subscribe in `onModuleInit` — not in the constructor
- Handle errors gracefully — publish a failure event if needed

---

## 5. Controller Pattern

Controllers are thin. They delegate everything to use cases.

```typescript
// ❌ BAD — logic in controller
@Post()
async create(@Body() dto: CreateVehicleDto) {
  const tenantId = this.request.tenantId; // Don't extract tenant here
  const vehicle = VehicleAggregate.create({ ... }); // Don't touch domain
  await this.repository.save(tenantId, vehicle); // Don't call repository
}

// ✅ GOOD — delegate to use case
@Post()
async create(@Body() dto: CreateVehicleDto) {
  return this.createUseCase.execute(dto);
}
```

---

## 6. Domain Event Design

```typescript
// ❌ BAD — leaks aggregate internals
interface VehicleSoldEvent extends DomainEvent {
  vehicle: VehicleAggregate; // Exposes full aggregate
}

// ✅ GOOD — only what consumers need
interface VehicleSoldEvent extends DomainEvent {
  readonly type: 'VehicleSold';
  readonly vehicleId: string;
  readonly plate: string;
}
```

```typescript
// ❌ BAD — framework import in domain event
import { Logger } from '@nestjs/common';

// ✅ GOOD — pure interface, no imports except shared/domain
import type { DomainEvent } from '../../../../shared/domain/domain-event';
```

---

## 7. Anti-Patterns

| Anti-Pattern | Why | Do Instead |
|---|---|---|
| Mutable aggregate (`this.status = 'SOLD'`) | Breaks immutability, hides transitions | Return new instance with version + 1 |
| `any` in event handler cast | Destroys type safety | Define local typed interface |
| Repository without `tenantId` | Data leak across tenants | `tenantId` is always the first parameter |
| Publishing event before persisting | Ghost events on persistence failure | Persist first, then publish |
| Importing another module's domain | Tight coupling, blocks extraction | Use events + local interface |
| Business logic in controller | Controller becomes a God class | Delegate to use case |
| Business logic in repository | Repository becomes a service | Keep repository as pure CRUD + mapping |
| `version` not checked in save | Lost updates under concurrency | Compare `existing.version + 1 === incoming.version` |
| Domain importing `@nestjs/*` | Domain depends on framework | Domain is pure TypeScript, no decorators |
| `fromPersistence` that validates | Rejects persisted data on schema evolution | `fromPersistence` trusts the DB; `create` validates |

---

## 8. New Module Checklist

1. Create `src/modules/<name>/`
2. Domain layer first:
   - [ ] Aggregate in `domain/aggregates/` (extends `BaseAggregate`, private constructor, `create`, `fromPersistence`)
   - [ ] Value Objects in `domain/value-objects/` (if needed)
   - [ ] Repository interface in `domain/repositories/` (`tenantId` in all methods)
   - [ ] Events in `domain/events/` (pure payload, extends `DomainEvent`)
3. Application layer:
   - [ ] Constants in `application/constants.ts` (Symbols)
   - [ ] DTOs in `application/dto/`
   - [ ] Port in interfaces in `application/ports/in/` (`execute(...)`)
   - [ ] Use cases in `application/use-cases/` (implements port in)
   - [ ] Mapper in `application/mappers/`
4. Infrastructure layer:
   - [ ] Prisma repository in `infrastructure/persistence/` (`toAggregate` + optimistic lock)
   - [ ] Event handlers in `infrastructure/handlers/` (if consuming events)
5. Presentation:
   - [ ] Controller in `presentation/http/` (injects only port in interfaces)
6. Module:
   - [ ] `<name>.module.ts` with `{ provide: TOKEN, useClass: Impl }`
7. Prisma schema:
   - [ ] Add model to `prisma/schema.prisma` with `tenantId`, `version`, `@@index([tenantId, id])`
8. Register:
   - [ ] Import module in `app.module.ts`
