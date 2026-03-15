import type { RouteObject } from "react-router";
import { ClientesPage } from "./pages/ClientesPage";
import { ClientDetailPage } from "./pages/ClientDetailPage";

export const clientesRoutes: RouteObject[] = [
  {
    path: "clientes",
    children: [
      { index: true, Component: ClientesPage },
      { path: ":clientId", Component: ClientDetailPage },
    ],
  },
];
