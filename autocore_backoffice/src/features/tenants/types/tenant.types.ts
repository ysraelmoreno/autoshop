export interface Tenant {
  id: string;
  legalName: string;
  tradeName: string;
  taxId: string;
  legalType: string;
  country: string;
  timezone: string;
  currency: string;
  language: string;
  enabledFeatures: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AddressDto {
  street: string;
  number: string;
  complement?: string | null;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface ContactDto {
  name: string;
  email: string;
  phone: string;
}

export interface OwnerDto {
  email: string;
  password: string;
}

export interface CreateTenantDto {
  legalName: string;
  tradeName: string;
  taxId: string;
  legalType: string;
  country: string;
  timezone: string;
  currency: string;
  language: string;
  preset?: string;
  enabledFeatures?: string[];
  billingAddress?: AddressDto;
  headquartersAddress?: AddressDto;
  primaryContact?: ContactDto;
  financialContact?: ContactDto;
  technicalContact?: ContactDto;
  owner?: OwnerDto;
}

export interface UpdateTenantDto {
  tradeName?: string;
  legalName?: string;
  enabledFeatures?: string[];
}

export const LEGAL_TYPES = [
  { value: "MEI", label: "MEI" },
  { value: "LTDA", label: "LTDA" },
  { value: "SA", label: "S.A." },
  { value: "EIRELI", label: "EIRELI" },
  { value: "SLU", label: "SLU" },
  { value: "SIMPLES", label: "Simples Nacional" },
  { value: "COOPERATIVA", label: "Cooperativa" },
] as const;

export const FEATURE_PRESETS = [
  { value: "OFICINA_MECANICA", label: "Oficina Mecânica" },
  { value: "CONCESSIONARIA", label: "Concessionária" },
  { value: "OFICINA_VENDAS", label: "Oficina + Vendas" },
] as const;
