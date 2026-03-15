import { Package } from "lucide-react";
import type { FeatureModule } from "../types";
import { pecasRoutes } from "./routes";

export const pecasFeature: FeatureModule = {
  route: pecasRoutes[0],
  menu: {
    path: "/pecas",
    label: "Peças",
    icon: Package,
    order: 4,
  },
  featureKey: "PARTS",
};
