import type { RouteObject } from "react-router";
import { EstoquePage } from "./pages/EstoquePage";

export const estoqueRoutes: RouteObject[] = [
  { path: "estoque", Component: EstoquePage },
];
