import { LayoutDashboard } from "lucide-react";
import type { FeatureModule } from "../types";
import { dashboardRoutes } from "./routes";

export const dashboardFeature: FeatureModule = {
  route: dashboardRoutes[0],
  menu: {
    path: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    order: 0,
  },
};
