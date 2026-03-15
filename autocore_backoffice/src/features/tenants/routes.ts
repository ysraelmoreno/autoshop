import type { RouteObject } from "react-router";
import { TenantsPage } from "./pages/TenantsPage";
import { CreateTenantPage } from "./pages/CreateTenantPage";
import { TenantDetailPage } from "./pages/TenantDetailPage";

export const tenantsRoutes: RouteObject[] = [
  {
    path: "tenants",
    children: [
      { index: true, Component: TenantsPage },
      { path: "new", Component: CreateTenantPage },
      { path: ":tenantId", Component: TenantDetailPage },
    ],
  },
];
