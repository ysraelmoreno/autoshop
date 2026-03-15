# Frontend Patterns – autocore_frontend

## 1. Component Composition

### Always use shadcn/ui primitives

The project has a full set in `src/components/ui/`. Never recreate what already exists.

```tsx
// ❌ BAD — raw HTML
<button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg">
  <Plus className="w-4 h-4" /> Novo Cliente
</button>

// ✅ GOOD — shadcn/ui Button
import { Button } from "@/components/ui/button";

<Button>
  <Plus className="w-4 h-4" /> Novo Cliente
</Button>
```

```tsx
// ❌ BAD — raw table
<table className="w-full"><thead>...</thead></table>

// ✅ GOOD — shadcn/ui Table
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Cliente</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableCell>{nome}</TableCell></TableRow>
  </TableBody>
</Table>
```

### Use design tokens, not raw colors

The theme is defined in `src/styles/theme.css` with CSS variables mapped to Tailwind via `@theme inline`.

```tsx
// ❌ BAD — hardcoded color
<div className="bg-blue-600 text-white">

// ✅ GOOD — semantic token
<div className="bg-primary text-primary-foreground">
```

Available tokens: `background`, `foreground`, `card`, `card-foreground`, `primary`, `secondary`, `muted`, `muted-foreground`, `accent`, `destructive`, `border`, `input`, `ring`, `sidebar-*`, `header-*`, `chart-1..5`.

### cn() for conditional classes

Always use `cn()` from `components/ui/utils` for merging Tailwind classes:

```tsx
import { cn } from "@/components/ui/utils";

<div className={cn("px-4 py-2", isActive && "bg-accent text-accent-foreground")} />
```

---

## 2. Data Flow

### Pages orchestrate; they don't fetch

```tsx
// ❌ BAD — data and logic in the page
export function ClientesPage() {
  const [data, setData] = useState([]);
  useEffect(() => { fetch("/api/clientes").then(...) }, []);
  return <table>...</table>;
}

// ✅ GOOD — page composes hook + component
export function ClientesPage() {
  const { clientes, isLoading, error } = useClientesList();

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorCard message={error.message} />;

  return (
    <PageContainer title="Clientes" count={clientes.length}>
      <ClientesTable data={clientes} />
    </PageContainer>
  );
}
```

### Hook structure

```typescript
// features/clientes/hooks/useClientesList.ts
import { useState, useEffect } from "react";
import { clienteService } from "../services/cliente.service";
import type { ClienteResponse } from "../types/cliente.types";

export function useClientesList() {
  const [clientes, setClientes] = useState<ClienteResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    clienteService.list()
      .then(setClientes)
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, []);

  return { clientes, isLoading, error };
}
```

### Service structure

```typescript
// features/clientes/services/cliente.service.ts
import { api } from "../../../lib/api";
import type { ClienteResponse, CreateClienteDto } from "../types/cliente.types";

export const clienteService = {
  list: () => api.get<ClienteResponse[]>("/clientes"),
  getById: (id: string) => api.get<ClienteResponse>(`/clientes/${id}`),
  create: (dto: CreateClienteDto) => api.post<ClienteResponse>("/clientes", dto),
  update: (id: string, dto: Partial<CreateClienteDto>) => api.put<ClienteResponse>(`/clientes/${id}`, dto),
  delete: (id: string) => api.delete(`/clientes/${id}`),
};
```

---

## 3. Shared API Client

Create `src/lib/api.ts` as a thin typed wrapper:

```typescript
const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: HeadersInit = { "Content-Type": "application/json" };
  const tenantId = localStorage.getItem("tenantId");
  if (tenantId) headers["X-Tenant-Id"] = tenantId;

  const token = localStorage.getItem("access_token");
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers: { ...headers, ...options?.headers } });
  if (!res.ok) throw new ApiError(res.status, await res.text());
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T = void>(path: string) => request<T>(path, { method: "DELETE" }),
};

export class ApiError extends Error {
  constructor(public status: number, public body: string) {
    super(`API ${status}: ${body}`);
  }
}
```

---

## 4. Loading & Error States

Every page that fetches data must handle three states:

1. **Loading** — use `Skeleton` from shadcn/ui
2. **Error** — use an error card with retry action
3. **Empty** — use an empty state with CTA

```tsx
if (isLoading) return <Skeleton className="h-64 w-full" />;
if (error) return <Alert variant="destructive"><AlertDescription>{error.message}</AlertDescription></Alert>;
if (data.length === 0) return <EmptyState title="Nenhum cliente" action={<Button>Cadastrar</Button>} />;
```

---

## 5. Naming Conventions

| Artifact | Pattern | Example |
|----------|---------|---------|
| Feature folder | kebab-case | `ordens-servico/` |
| Page component | PascalCase + `Page` | `ClientesPage.tsx` |
| Feature component | PascalCase + feature prefix | `ClientesTable.tsx` |
| Hook | `use` + PascalCase | `useClientesList.ts` |
| Service | kebab-case + `.service` | `cliente.service.ts` |
| Types | kebab-case + `.types` | `cliente.types.ts` |
| Store/State | kebab-case + `.store` | `cliente.store.ts` |
| UI component (shadcn) | kebab-case | `button.tsx`, `alert-dialog.tsx` |
| FeatureModule export | camelCase + `Feature` | `clientesFeature` |

---

## 6. Anti-Patterns to Avoid

| Anti-Pattern | Why it's bad | Do instead |
|---|---|---|
| Mock data inline in pages | Couples data to presentation; blocks API integration | Move to services or `__mocks__/` fixtures |
| Raw HTML (`<button>`, `<input>`, `<table>`) | Inconsistent UI, duplicated styling effort | Use shadcn/ui components |
| Hardcoded colors (`bg-blue-600`) | Breaks dark mode, ignores design system | Use tokens (`bg-primary`) |
| Feature importing from another feature | Tight coupling, blocks independent evolution | Extract to `src/components/`, `src/lib/`, or `src/types/` |
| `any` type | Destroys type safety | Use explicit types or `unknown` + type guard |
| Huge page components (100+ lines of JSX) | Unreadable, untestable | Extract feature components |
| Strings hardcoded in UI ("AutoMax Matriz") | Not localizable, not configurable | Use constants, config, or context |
| `useEffect` for data fetching without cleanup | Race conditions, memory leaks | Use abort controller or dedicated library |

---

## 7. Creating a New Feature Checklist

1. Create folder `src/features/<name>/`
2. Create `types/<name>.types.ts` — define DTOs and response types
3. Create `services/<name>.service.ts` — implement API calls
4. Create `hooks/use<Name>*.ts` — encapsulate data fetching
5. Create `components/<Name>*.tsx` — build UI with shadcn/ui
6. Create `pages/<Name>Page.tsx` — compose hooks + components
7. Create `routes.ts` — define `RouteObject[]`
8. Create `index.ts` — export `FeatureModule`
9. Register in `features/registry.ts`
