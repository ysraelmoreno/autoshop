import type { FeatureModule } from "./types";
import { dashboardFeature } from "./dashboard";
import { tenantsFeature } from "./tenants";
import { accountsFeature } from "./accounts";

const allFeatures: FeatureModule[] = [
  dashboardFeature,
  tenantsFeature,
  accountsFeature,
];

export const featureRoutes = allFeatures
  .sort((a, b) => (a.menu.order ?? 99) - (b.menu.order ?? 99))
  .map((f) => f.route);

export const menuItems = allFeatures
  .sort((a, b) => (a.menu.order ?? 99) - (b.menu.order ?? 99))
  .map((f) => ({
    path: f.menu.path,
    label: f.menu.label,
    icon: f.menu.icon,
  }));
