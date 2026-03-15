import type { RouteObject } from "react-router";
import { OrdensServicoPage } from "./pages/OrdensServicoPage";
import { NovaOrdemServicoPage } from "./pages/NovaOrdemServicoPage";
import { DetalhesOrdemServicoPage } from "./pages/DetalhesOrdemServicoPage";

export const ordensServicoRoutes: RouteObject[] = [
  {
    path: "ordens-servico",
    children: [
      { index: true, Component: OrdensServicoPage },
      { path: "nova", Component: NovaOrdemServicoPage },
      { path: ":id", Component: DetalhesOrdemServicoPage },
    ],
  },
];
