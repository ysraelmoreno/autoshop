export const CORE_FEATURES = ['DASHBOARD', 'SETTINGS'] as const;

export const TOGGLEABLE_FEATURES = [
  'VEHICLE_STOCK',
  'SERVICE_ORDERS',
  'CLIENTS',
  'CUSTOMER_VEHICLES',
  'EMPLOYEES',
  'DEPARTMENTS',
  'PARTS',
  'FINANCE',
  'REPORTS',
] as const;

export const ALL_FEATURE_KEYS = [
  ...CORE_FEATURES,
  ...TOGGLEABLE_FEATURES,
] as const;

export type CoreFeature = (typeof CORE_FEATURES)[number];
export type ToggleableFeature = (typeof TOGGLEABLE_FEATURES)[number];
export type FeatureKeyValue = (typeof ALL_FEATURE_KEYS)[number];

export function isValidFeatureKey(s: string): s is FeatureKeyValue {
  return ALL_FEATURE_KEYS.includes(s as FeatureKeyValue);
}

export function isCoreFeature(s: string): s is CoreFeature {
  return CORE_FEATURES.includes(s as CoreFeature);
}

const OFICINA_MECANICA: ToggleableFeature[] = [
  'SERVICE_ORDERS',
  'CLIENTS',
  'CUSTOMER_VEHICLES',
  'PARTS',
  'EMPLOYEES',
  'FINANCE',
  'REPORTS',
];

const CONCESSIONARIA: ToggleableFeature[] = [...TOGGLEABLE_FEATURES];

const OFICINA_VENDAS: ToggleableFeature[] = [...TOGGLEABLE_FEATURES];

export const FEATURE_PRESETS: Record<string, ToggleableFeature[]> = {
  OFICINA_MECANICA,
  CONCESSIONARIA,
  OFICINA_VENDAS,
};

export const PRESET_LABELS: Record<string, string> = {
  OFICINA_MECANICA: 'Oficina Mecânica',
  CONCESSIONARIA: 'Concessionária',
  OFICINA_VENDAS: 'Oficina + Vendas',
};

export function resolvePreset(preset: string): ToggleableFeature[] {
  const features = FEATURE_PRESETS[preset];
  if (!features) {
    throw new Error(`Unknown feature preset: ${preset}`);
  }
  return [...features];
}

export function getDefaultFeatures(): string[] {
  return [...TOGGLEABLE_FEATURES];
}
