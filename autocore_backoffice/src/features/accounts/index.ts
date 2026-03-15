import type { FeatureModule } from "../types";
import { accountsRoutes } from "./routes";
import { Users } from "lucide-react";

export const accountsFeature: FeatureModule = {
  route: accountsRoutes[0],
  menu: { path: "/accounts", label: "Contas", icon: Users, order: 3 },
};
