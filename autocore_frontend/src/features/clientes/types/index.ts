export type ClientType = "PF" | "PJ";

export interface Client {
  id: string;
  document: string;
  name: string;
  type: ClientType;
  tradeName: string | null;
  email: string | null;
  phone: string | null;
  version: number;
}

export interface CreateClientDto {
  document: string;
  name: string;
  type: ClientType;
  tradeName?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface UpdateClientDto {
  name?: string;
  type?: ClientType;
  tradeName?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface CustomerVehicleSummary {
  id: string;
  clientId: string;
  plate: string;
  brand: string;
  model: string;
  year: number;
  color: string | null;
  mileage: number | null;
  vin: string | null;
  version: number;
}

export type ServiceOrderStatus =
  | "DRAFT"
  | "APPROVED"
  | "IN_PROGRESS"
  | "DONE"
  | "CANCELLED";

export interface ServiceOrderFinancial {
  subtotal: number;
  discount: number;
  total: number;
}

export interface CreateCustomerVehicleDto {
  clientId: string;
  plate: string;
  brand: string;
  model: string;
  year: number;
  color?: string | null;
  mileage?: number | null;
  vin?: string | null;
}

export interface ClientServiceOrder {
  id: string;
  code: string;
  clientId: string;
  vehicleId: string;
  status: ServiceOrderStatus;
  complaint: string | null;
  financial: ServiceOrderFinancial;
  createdAt: string;
  version: number;
}
