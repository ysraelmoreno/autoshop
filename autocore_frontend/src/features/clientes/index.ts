import { Users } from "lucide-react";
import type { FeatureModule } from "../types";
import { clientesRoutes } from "./routes";

export const clientesFeature: FeatureModule = {
  route: clientesRoutes[0],
  menu: {
    path: "/clientes",
    label: "Clientes",
    icon: Users,
    order: 3,
  },
  featureKey: "CLIENTS",
};
