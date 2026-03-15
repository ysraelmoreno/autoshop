import { FileText } from "lucide-react";
import type { FeatureModule } from "../types";
import { relatoriosRoutes } from "./routes";

export const relatoriosFeature: FeatureModule = {
  route: relatoriosRoutes[0],
  menu: {
    path: "/relatorios",
    label: "Relatórios",
    icon: FileText,
    order: 6,
  },
  featureKey: "REPORTS",
};
