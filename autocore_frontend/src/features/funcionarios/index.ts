import { Wrench } from "lucide-react";
import type { FeatureModule } from "../types";
import { funcionariosRoutes } from "./routes";

export const funcionariosFeature: FeatureModule = {
  route: funcionariosRoutes[0],
  menu: {
    path: "/funcionarios",
    label: "Funcionários",
    icon: Wrench,
    order: 4,
  },
  featureKey: "EMPLOYEES",
};
