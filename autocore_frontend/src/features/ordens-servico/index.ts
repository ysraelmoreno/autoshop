import { Wrench } from "lucide-react";
import type { FeatureModule } from "../types";
import { ordensServicoRoutes } from "./routes";

export const ordensServicoFeature: FeatureModule = {
  route: ordensServicoRoutes[0],
  menu: {
    path: "/ordens-servico",
    label: "Ordens de Serviço",
    icon: Wrench,
    order: 2,
  },
  featureKey: "SERVICE_ORDERS",
};
