# Auto Core Backend – CURL para testes dos endpoints

**Importar no Insomnia:** use o arquivo [`autocore-backend-insomnia.json`](./autocore-backend-insomnia.json) (Import → From File). O ambiente inclui variáveis `base_url`, `tenant_id`, `client_id`, `service_order_id`, `inventory_item_id` e `access_token` para preencher após as respostas.

Base URL padrão: `http://localhost:3000` (ajuste se `PORT` for outro).

O tenant é definido pelo header `X-Tenant-Id` ou, após login, pelo JWT (o `tenantId` vem do token). Para rotas que exigem autenticação, use o header `Authorization: Bearer <accessToken>`.

---

## 1. Auth

### 1.1 Registrar usuário

```bash
curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@oficina.com",
    "password": "senha123",
    "tenantId": "tenant-001"
  }'
```

Resposta esperada: `{"userId":"<uuid>"}`.

### 1.2 Login

É obrigatório enviar o tenant no header para identificar o contexto.

```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{
    "email": "admin@oficina.com",
    "password": "senha123"
  }'
```

Resposta esperada: `{"accessToken":"...","refreshToken":"...","expiresIn":3600}`.

Guarde o `accessToken` para as próximas requisições autenticadas.

### 1.3 Refresh token

```bash
curl -s -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<refresh_token_obtido_no_login>"
  }'
```

---

## 2. Clientes

As rotas de clientes usam o tenant do header `X-Tenant-Id` ou do JWT (quando `Authorization: Bearer` for enviado). Para testes sem auth, envie `X-Tenant-Id`.

Substitua `$TOKEN` pelo `accessToken` do login quando for testar com autenticação.

### 2.1 Criar cliente (PF)

```bash
curl -s -X POST http://localhost:3000/clients \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{
    "document": "12345678901",
    "name": "João Silva",
    "type": "PF"
  }'
```

### 2.2 Criar cliente (PJ)

```bash
curl -s -X POST http://localhost:3000/clients \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{
    "document": "12345678000199",
    "name": "Oficina do João Ltda",
    "type": "PJ",
    "tradeName": "Oficina do João"
  }'
```

### 2.3 Listar clientes

```bash
curl -s http://localhost:3000/clients \
  -H "X-Tenant-Id: tenant-001"
```

Com JWT:

```bash
curl -s http://localhost:3000/clients \
  -H "Authorization: Bearer $TOKEN"
```

### 2.4 Buscar cliente por documento

```bash
curl -s "http://localhost:3000/clients/by-document/12345678901" \
  -H "X-Tenant-Id: tenant-001"
```

Pode enviar o documento com ou sem formatação (pontos/traços); a busca usa apenas dígitos.

### 2.5 Buscar cliente por ID

Substitua `{id}` pelo UUID do cliente.

```bash
curl -s http://localhost:3000/clients/{id} \
  -H "X-Tenant-Id: tenant-001"
```

Exemplo:

```bash
curl -s http://localhost:3000/clients/550e8400-e29b-41d4-a716-446655440000 \
  -H "X-Tenant-Id: tenant-001"
```

### 2.6 Atualizar cliente

Substitua `{id}` pelo UUID do cliente. Todos os campos do body são opcionais.

```bash
curl -s -X PUT http://localhost:3000/clients/{id} \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{
    "name": "João Silva Atualizado",
    "tradeName": null
  }'
```

### 2.7 Remover cliente

```bash
curl -s -X DELETE http://localhost:3000/clients/{id} \
  -H "X-Tenant-Id: tenant-001"
```

---

## 3. Ordens de Serviço (Service Orders)

Todas as rotas exigem `X-Tenant-Id` ou JWT. Substitua `{id}` pelo UUID da OS.

### 3.1 Criar OS (status DRAFT)

```bash
curl -s -X POST http://localhost:3000/service-orders \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{"clientId": "<uuid_do_cliente>"}'
```

### 3.2 Adicionar item (peça ou serviço)

```bash
curl -s -X POST http://localhost:3000/service-orders/{id}/items \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{
    "description": "Troca de óleo",
    "type": "SERVICE",
    "quantity": 1,
    "unitPrice": 80.00
  }'
```

Para **peça** com reserva de estoque (Épico 5), informe `inventoryItemId` (UUID do item de inventário):

```bash
curl -s -X POST http://localhost:3000/service-orders/{id}/items \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{
    "description": "Filtro de óleo",
    "type": "PART",
    "quantity": 2,
    "unitPrice": 25.00,
    "inventoryItemId": "<uuid_do_item_inventario>"
  }'
```

Tipo pode ser `PART` (peça) ou `SERVICE` (serviço). O total é recalculado no aggregate. Ao aprovar a OS, itens PART com `inventoryItemId` disparam reserva no módulo de estoque.

### 3.3 Aprovar OS (DRAFT → APPROVED)

Publica o evento `ServiceOrderApproved` (para reserva de estoque no Épico 5).

```bash
curl -s -X POST http://localhost:3000/service-orders/{id}/approve \
  -H "X-Tenant-Id: tenant-001"
```

### 3.4 Cancelar OS

Permitido a partir de DRAFT ou APPROVED.

```bash
curl -s -X POST http://localhost:3000/service-orders/{id}/cancel \
  -H "X-Tenant-Id: tenant-001"
```

### 3.5 Listar ordens de serviço

```bash
curl -s http://localhost:3000/service-orders \
  -H "X-Tenant-Id: tenant-001"
```

### 3.6 Buscar OS por ID

```bash
curl -s "http://localhost:3000/service-orders/{id}" \
  -H "X-Tenant-Id: tenant-001"
```

---

## 4. Estoque (Inventory) – Épico 5

Todas as rotas exigem `X-Tenant-Id` ou JWT. Substitua `{id}` pelo UUID do item.

### 4.1 Criar item de inventário (peça)

```bash
curl -s -X POST http://localhost:3000/inventory \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{
    "sku": "FILTRO-OLEO-001",
    "name": "Filtro de óleo",
    "initialQuantity": 50
  }'
```

Resposta: `id`, `sku`, `name`, `availableQuantity`, `reservedQuantity`, `version`. Use o `id` como `inventoryItemId` ao adicionar peça na OS (3.2).

### 4.2 Listar itens de inventário

```bash
curl -s http://localhost:3000/inventory \
  -H "X-Tenant-Id: tenant-001"
```

### 4.3 Buscar item por ID

```bash
curl -s "http://localhost:3000/inventory/{id}" \
  -H "X-Tenant-Id: tenant-001"
```

### 4.4 Atualizar item (nome e/ou ajuste de quantidade)

```bash
curl -s -X PATCH http://localhost:3000/inventory/{id} \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{
    "name": "Filtro de óleo premium",
    "adjustAvailable": 10
  }'
```

`adjustAvailable`: delta (positivo = entrada, negativo = saída). O domínio proíbe estoque negativo.

### 4.5 Remover item

```bash
curl -s -X DELETE http://localhost:3000/inventory/{id} \
  -H "X-Tenant-Id: tenant-001"
```

### 4.6 Reserva via evento (US-011)

Ao **aprovar** uma OS (3.3) que tenha itens do tipo PART com `inventoryItemId`, o módulo de estoque consome o evento `ServiceOrderApproved` e reserva as quantidades (reduz `availableQuantity`, aumenta `reservedQuantity`). Em caso de falha (ex.: estoque insuficiente), é publicado `InventoryReservationFailed`. A reserva é idempotente por (tenantId, serviceOrderId).

---

## 5. Veículos (Épico 7)

Todas as rotas exigem `X-Tenant-Id` ou JWT. Status: `AVAILABLE` → `RESERVED` | `SOLD`; `RESERVED` → `AVAILABLE` | `SOLD`; `SOLD` (sem transição de volta).

### 5.1 Criar veículo

```bash
curl -s -X POST http://localhost:3000/vehicles \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{
    "plate": "ABC-1D23",
    "description": "Sedan 2022"
  }'
```

### 5.2 Listar veículos

```bash
curl -s http://localhost:3000/vehicles -H "X-Tenant-Id: tenant-001"
```

### 5.3 Buscar veículo por ID

```bash
curl -s "http://localhost:3000/vehicles/{id}" -H "X-Tenant-Id: tenant-001"
```

### 5.4 Atualizar veículo (descrição)

```bash
curl -s -X PATCH http://localhost:3000/vehicles/{id} \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: tenant-001" \
  -d '{"description": "Sedan 2022 - revisado"}'
```

### 5.5 Reservar veículo (AVAILABLE → RESERVED)

```bash
curl -s -X POST http://localhost:3000/vehicles/{id}/reserve \
  -H "X-Tenant-Id: tenant-001"
```

### 5.6 Liberar reserva (RESERVED → AVAILABLE)

```bash
curl -s -X POST http://localhost:3000/vehicles/{id}/release \
  -H "X-Tenant-Id: tenant-001"
```

### 5.7 Vender veículo (AVAILABLE ou RESERVED → SOLD)

Publica o evento `VehicleSold`. Não é possível voltar de SOLD para AVAILABLE.

```bash
curl -s -X POST http://localhost:3000/vehicles/{id}/sell \
  -H "X-Tenant-Id: tenant-001"
```

### 5.8 Remover veículo

```bash
curl -s -X DELETE http://localhost:3000/vehicles/{id} \
  -H "X-Tenant-Id: tenant-001"
```

---

## 6. Fluxo de teste sugerido

1. Registrar um usuário (1.1).
2. Fazer login (1.2) e guardar o `accessToken`.
3. Criar um cliente PF (2.1) e guardar o `id` da resposta.
4. Criar um item de inventário (4.1) e guardar o `id` para usar como `inventoryItemId` em peças.
5. Criar uma OS vinculada ao cliente (3.1); guardar o `id` da OS.
6. Adicionar itens na OS (3.2) — serviço e peça (com `inventoryItemId`); conferir `total`.
7. Aprovar a OS (3.3); o estoque reserva as peças (4.6). Listar inventário (4.2) para ver `reservedQuantity`.
8. Listar e buscar OS por ID (3.5, 3.6).
9. (Opcional) Cancelar uma OS (3.4) ou criar outra e cancelar em DRAFT.

Exemplo em uma linha (após criar cliente e guardar o ID em `CLIENT_ID`):

```bash
# Listar
curl -s http://localhost:3000/clients -H "X-Tenant-Id: tenant-001"

# Buscar por ID (substitua CLIENT_ID)
curl -s "http://localhost:3000/clients/$CLIENT_ID" -H "X-Tenant-Id: tenant-001"
```

---

## 7. Variáveis de ambiente para testes

Em um shell, você pode definir:

```bash
export BASE_URL="http://localhost:3000"
export TENANT_ID="tenant-001"
export TOKEN=""   # preencher após o login
```

E usar nos CURLs:

```bash
curl -s "$BASE_URL/clients" -H "X-Tenant-Id: $TENANT_ID"
curl -s "$BASE_URL/clients" -H "Authorization: Bearer $TOKEN"
```
