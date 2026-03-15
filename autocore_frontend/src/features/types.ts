import type { LucideIcon } from "lucide-react";
import type { RouteObject } from "react-router";

/**
 * Contrato de um módulo feature-based. Cada pasta em `features/` deve
 * exportar em index.ts: route (para o router) e menu (para a sidebar).
 */
export interface FeatureModule {
  /** Configuração da rota (index ou path + Component) */
  route: RouteObject;
  /** Item do menu: path, label, ícone e ordem opcional */
  menu: {
    path: string;
    label: string;
    icon: LucideIcon;
    order?: number;
  };
  /** If undefined, always visible (core). Otherwise must be in tenant's enabledFeatures. */
  featureKey?: string;
}
