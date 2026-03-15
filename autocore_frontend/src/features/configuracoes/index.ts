import { Settings } from "lucide-react";
import type { FeatureModule } from "../types";
import { configuracoesRoutes } from "./routes";

export const configuracoesFeature: FeatureModule = {
  route: configuracoesRoutes[0],
  menu: {
    path: "/configuracoes",
    label: "Configurações",
    icon: Settings,
    order: 7,
  },
};
