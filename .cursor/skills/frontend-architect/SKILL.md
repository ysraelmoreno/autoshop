---
name: frontend-architect
description: Act as a Software Architect when developing in autocore_frontend/. Enforce feature-based structure, scalable patterns, and best practices for React + Vite + Tailwind. Use when creating or editing files inside autocore_frontend/, when the user mentions frontend features, pages, components, or asks about frontend architecture.
---

# Frontend Architect – autocore_frontend

Act as a **Software Architect**. Every decision must prioritize: scalability, separation of concerns, type safety, and consistency.

## Stack

- React 18 + Vite 6 + TypeScript (strict)
- Tailwind CSS v4 (CSS-based config, design tokens in `styles/theme.css`)
- shadcn/ui components (`components/ui/`) — Radix + CVA + `cn()`
- react-router 7 (data router with `createBrowserRouter`)
- pnpm

## Feature-Based Architecture

Every business domain lives in `src/features/<feature-name>/`. Features are **self-contained modules**.

### Structure per feature

```
features/<feature-name>/
├── index.ts              # FeatureModule export (route + menu)
├── routes.ts             # RouteObject[] for this feature
├── pages/                # Route-level components (one per route)
│   └── <Feature>Page.tsx
├── components/           # Feature-scoped UI components
│   └── <Feature>Table.tsx
├── hooks/                # Feature-scoped hooks
│   └── use<Feature>.ts
├── services/             # API calls for this feature
│   └── <feature>.service.ts
├── state/                # Feature-scoped state (context, store)
│   └── <feature>.store.ts
└── types/                # Feature-scoped types
    └── <feature>.types.ts
```

### FeatureModule contract

Every feature exports a `FeatureModule` from `index.ts`:

```typescript
// features/clientes/index.ts
import type { FeatureModule } from "../types";
import { clientesRoutes } from "./routes";
import { Users } from "lucide-react";

export const clientesFeature: FeatureModule = {
  route: clientesRoutes[0],
  menu: { path: "/clientes", label: "Clientes", icon: Users, order: 3 },
};
```

New features must be registered in `features/registry.ts`.

## Layers within a Feature

### Pages (Presentation)

- Orchestrate layout and compose feature components. Minimal logic.
- Delegate data fetching to hooks, API calls to services, business types to `types/`.
- Never contain inline mock data or direct fetch calls.

### Components (Feature UI)

- Reusable within the feature. If reused across features, promote to `src/components/`.
- Always use shadcn/ui primitives (`Button`, `Input`, `Table`, `Card`) instead of raw HTML.
- Accept data via props; no direct service calls inside components.

### Hooks (State & Logic)

- Encapsulate data fetching, local state, and side effects.
- Name: `use<Feature><Action>.ts` (e.g., `useClientesList.ts`).
- Return typed objects: `{ data, isLoading, error, refetch }`.

### Services (API Layer)

- One service file per feature domain. Pure functions, no React.
- Use a shared API client from `src/lib/api.ts` (see PATTERNS.md).
- Always type request and response: `createCliente(dto: CreateClienteDto): Promise<ClienteResponse>`.

### Types

- Feature-scoped DTOs, response types, enums.
- Shared types go in `src/types/`.

## Rules

1. **Use shadcn/ui** — never raw `<button>`, `<input>`, `<table>`. The project has 40+ UI components ready.
2. **Use design tokens** — never hardcode colors (`bg-blue-600`). Use semantic tokens (`bg-primary`, `text-muted-foreground`, `bg-card`).
3. **No data in pages** — pages compose hooks and components; data fetching lives in hooks, API calls in services.
4. **Type everything** — no `any`. Props, API responses, and state must have explicit types.
5. **Feature isolation** — features don't import from other features. Shared code lives in `src/components/`, `src/hooks/`, `src/lib/`, or `src/types/`.
6. **One export per concern** — barrel exports (`index.ts`) for public API of each subfolder. Internal files are not imported directly by other features.

## Detailed Patterns

For component composition rules, API client setup, error/loading patterns, and anti-patterns to avoid, see [PATTERNS.md](PATTERNS.md).
