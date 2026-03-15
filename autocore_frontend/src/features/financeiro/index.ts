import { DollarSign } from "lucide-react";
import type { FeatureModule } from "../types";
import { financeiroRoutes } from "./routes";

export const financeiroFeature: FeatureModule = {
  route: financeiroRoutes[0],
  menu: {
    path: "/financeiro",
    label: "Financeiro",
    icon: DollarSign,
    order: 5,
  },
  featureKey: "FINANCE",
};
