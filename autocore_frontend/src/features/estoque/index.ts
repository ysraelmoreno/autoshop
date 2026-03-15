import { Car } from "lucide-react";
import type { FeatureModule } from "../types";
import { estoqueRoutes } from "./routes";

export const estoqueFeature: FeatureModule = {
  route: estoqueRoutes[0],
  menu: {
    path: "/estoque",
    label: "Estoque",
    icon: Car,
    order: 1,
  },
  featureKey: "VEHICLE_STOCK",
};
