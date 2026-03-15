import { Building2 } from "lucide-react";
import type { FeatureModule } from "../types";
import { departamentosRoutes } from "./routes";

export const departamentosFeature: FeatureModule = {
  route: departamentosRoutes[0],
  menu: {
    path: "/departamentos",
    label: "Departamentos",
    icon: Building2,
    order: 5,
  },
  featureKey: "DEPARTMENTS",
};
