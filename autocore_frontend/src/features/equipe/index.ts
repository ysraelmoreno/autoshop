import type { FeatureModule } from "../types";
import { equipeRoutes } from "./routes";
import { Users } from "lucide-react";

export const equipeFeature: FeatureModule = {
  route: equipeRoutes[0],
  menu: { path: "/equipe", label: "Equipe", icon: Users, order: 5 },
};
