import type { RouteObject } from "react-router";
import { FinanceiroPage } from "./pages/FinanceiroPage";

export const financeiroRoutes: RouteObject[] = [
  { path: "financeiro", Component: FinanceiroPage },
];
