import type { FeatureModule } from "../types";
import { tenantsRoutes } from "./routes";
import { Building2 } from "lucide-react";

export const tenantsFeature: FeatureModule = {
  route: tenantsRoutes[0],
  menu: { path: "/tenants", label: "Tenants", icon: Building2, order: 2 },
};
