# Integração com PostgreSQL

Os módulos **Auth**, **Clientes**, **Ordens de Serviço** e **Estoque** estão integrados ao PostgreSQL via Prisma. Os repositórios usam a implementação **Prisma** (não mais in-memory) quando o backend sobe com `DATABASE_URL` configurado.

## Pré-requisitos

- Node 20.19+ (recomendado 22.x) para Prisma 7
- PostgreSQL 16 (ou compatível)
- Variável de ambiente `DATABASE_URL` (ex.: `postgresql://user:password@localhost:5432/autocore`)

## Passos

### 1. Instalar dependências

```bash
cd autocore_backend
pnpm install
```

Isso instala `@prisma/client`, `@prisma/adapter-pg` e `pg`.

### 2. Gerar o Prisma Client

Após alterações no `prisma/schema.prisma`:

```bash
pnpm run db:generate
# ou: pnpm exec prisma generate
```

O client é gerado em `node_modules/.prisma/client` e os tipos passam a ser reconhecidos pelo TypeScript.

### 3. Subir o banco (Docker)

Na raiz do repositório (onde está o `docker-compose.yml`):

```bash
docker compose up -d
```

Isso sobe o PostgreSQL com o banco `autocore` (usuário/senha conforme o `docker-compose.yml`).

### 4. Criar o schema no banco

**Opção A – Migrations (recomendado em produção):**

```bash
cd autocore_backend
pnpm run db:migrate
# ou: pnpm exec prisma migrate dev --name init
```

**Opção B – Push (rápido para dev):**

```bash
pnpm run db:push
```

### 5. Configurar `.env`

No `autocore_backend`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/autocore"
JWT_SECRET="seu-secret"
```

Use os mesmos usuário/senha/banco do `docker-compose.yml`.

### 6. Iniciar o backend

```bash
pnpm run start:dev
```

Se `DATABASE_URL` estiver definido, o `PrismaService` conecta ao Postgres e todos os repositórios (User, Role, Client, ServiceOrder, InventoryItem) usam o banco.

## Modelos (Prisma)

- **Branch** (Épico 9) – id, tenantId, version, name — filial/unidade física
- **User** – id, tenantId, version, email, passwordHash, roleId (FK Role), branchId?
- **Role** – id, tenantId, version, name, branchId?, permissions (JSON array)
- **Client** – id, tenantId, version, document, name, type, tradeName
- **ServiceOrder** – id, tenantId, version, clientId, branchId?, status
- **ServiceOrderItem** – id, serviceOrderId, description, type, quantity, unitPrice, inventoryItemId?
- **InventoryItem** – id, tenantId, version, sku, name, branchId?, availableQuantity, reservedQuantity
- **Vehicle** (Épico 7) – id, tenantId, version, plate, description, branchId?, status (AVAILABLE | RESERVED | SOLD)
- **OutboxEvent** (Épico 8) – id (eventId), tenantId, type, aggregateId, payload (JSON), occurredAt, processedAt?, createdAt

Índices e `@@unique` estão definidos para isolamento multi-tenant (tenantId + id ou tenantId + document/sku/email/name/plate). OutboxEvent tem índice em (processedAt, createdAt) para polling eficiente. Entidades multi-branch possuem índice composto `@@index([tenantId, branchId])`.

## Voltar a usar in-memory (opcional)

Para rodar sem Postgres (ex.: testes ou demos), seria necessário:

1. Não importar `PrismaModule` em `AppModule`.
2. Trocar os providers dos módulos de volta para `InMemory*Repository`.

Atualmente o backend **exige** `DATABASE_URL` e `PrismaModule`; sem eles a aplicação não inicia.
