import type { RouteObject } from "react-router";
import { DepartamentosPage } from "./pages/DepartamentosPage";

export const departamentosRoutes: RouteObject[] = [
  { path: "departamentos", Component: DepartamentosPage },
];
