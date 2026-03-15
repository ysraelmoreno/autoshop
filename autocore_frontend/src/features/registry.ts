import type { FeatureModule } from "./types";
import { dashboardFeature } from "./dashboard";
import { estoqueFeature } from "./estoque";
import { ordensServicoFeature } from "./ordens-servico";
import { clientesFeature } from "./clientes";
import { equipeFeature } from "./equipe";
import { pecasFeature } from "./pecas";
import { financeiroFeature } from "./financeiro";
import { relatoriosFeature } from "./relatorios";
import { configuracoesFeature } from "./configuracoes";
import { funcionariosFeature } from "./funcionarios";
import { departamentosFeature } from "./departamentos";

const allFeatures: FeatureModule[] = [
  dashboardFeature,
  estoqueFeature,
  ordensServicoFeature,
  clientesFeature,
  equipeFeature,
  funcionariosFeature,
  departamentosFeature,
  pecasFeature,
  financeiroFeature,
  relatoriosFeature,
  configuracoesFeature,
];

/** All routes registered (guard handles access at the component level) */
export const featureRoutes = allFeatures
  .sort((a, b) => (a.menu.order ?? 99) - (b.menu.order ?? 99))
  .map((f) => f.route);

/** Returns only features enabled for the given tenant */
export function getEnabledFeatures(
  enabledFeatures: string[],
): FeatureModule[] {
  return allFeatures
    .filter((f) => !f.featureKey || enabledFeatures.includes(f.featureKey))
    .sort((a, b) => (a.menu.order ?? 99) - (b.menu.order ?? 99));
}

/** @deprecated Use getEnabledFeatures for dynamic filtering */
export const menuItems = allFeatures
  .sort((a, b) => (a.menu.order ?? 99) - (b.menu.order ?? 99))
  .map((f) => ({
    path: f.menu.path,
    label: f.menu.label,
    icon: f.menu.icon,
  }));
