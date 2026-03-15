import type { LucideIcon } from "lucide-react";
import type { RouteObject } from "react-router";

export interface FeatureModule {
  route: RouteObject;
  menu: {
    path: string;
    label: string;
    icon: LucideIcon;
    order?: number;
  };
}
