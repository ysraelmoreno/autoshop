export type ItemType = "PART" | "SERVICE";

export type FuelLevel = "EMPTY" | "QUARTER" | "HALF" | "THREE_QUARTER" | "FULL";

export const FUEL_LEVEL_LABELS: Record<FuelLevel, string> = {
  EMPTY: "Vazio",
  QUARTER: "1/4",
  HALF: "1/2",
  THREE_QUARTER: "3/4",
  FULL: "Cheio",
};

export interface InspectionData {
  scratches: boolean;
  spareTire: boolean;
  documents: boolean;
  jack: boolean;
  notes?: string;
}

export interface AttachmentData {
  type: "PHOTO" | "DOCUMENT";
  url: string;
  description?: string;
}

export interface CreateServiceOrderItemDto {
  type: ItemType;
  description: string;
  quantity: number;
  unitPrice: number;
  inventoryItemId?: string | null;
  serviceId?: string | null;
  productId?: string | null;
}

export interface CreateServiceOrderDto {
  clientId: string;
  vehicleId: string;
  assignedEmployeeId?: string | null;
  createdByEmployeeId?: string | null;
  branchId?: string | null;
  complaint?: string;
  initialDiagnosis?: string | null;
  odometer?: number;
  fuelLevel?: string;
  requestedAt?: string;
  expectedDeliveryAt?: string | null;
  notes?: string;
  discount?: number;
  items?: CreateServiceOrderItemDto[];
  inspection?: InspectionData;
  attachments?: AttachmentData[];
}

export interface AddItemDto {
  description: string;
  type: ItemType;
  quantity: number;
  unitPrice: number;
  inventoryItemId?: string | null;
  serviceId?: string | null;
  productId?: string | null;
}

export interface ServiceOrderItemResponse {
  id: string;
  description: string;
  type: ItemType;
  quantity: number;
  unitPrice: number;
  amount: number;
  inventoryItemId?: string | null;
  serviceId?: string | null;
  productId?: string | null;
}

export interface ServiceOrderApprovalResponse {
  status: "PENDING" | "APPROVED";
  approvedBy: string | null;
  approvalChannel: string | null;
  approvedAt: string | null;
}

export interface ServiceOrderFinancialResponse {
  subtotal: number;
  discount: number;
  total: number;
}

export interface ServiceOrderResponse {
  id: string;
  code: string;
  clientId: string;
  vehicleId: string;
  assignedEmployeeId: string | null;
  createdByEmployeeId: string | null;
  branchId: string | null;
  status: string;
  complaint: string | null;
  initialDiagnosis: string | null;
  odometer: number | null;
  fuelLevel: string | null;
  requestedAt: string | null;
  expectedDeliveryAt: string | null;
  notes: string | null;
  inspection: InspectionData | null;
  attachments: AttachmentData[] | null;
  items: ServiceOrderItemResponse[];
  financial: ServiceOrderFinancialResponse;
  approval: ServiceOrderApprovalResponse;
  createdAt: string;
  version: number;
}

export interface ClientSummary {
  id: string;
  name: string;
  document: string;
  type: "PF" | "PJ";
  tradeName: string | null;
}

export interface InventoryItemSummary {
  id: string;
  sku: string;
  name: string;
  availableQuantity: number;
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

export interface CreateClientDto {
  document: string;
  name: string;
  type: "PF" | "PJ";
  tradeName?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface DraftItem {
  key: string;
  description: string;
  type: ItemType;
  quantity: number;
  unitPrice: number;
  inventoryItemId?: string | null;
  serviceId?: string | null;
  productId?: string | null;
}

export interface ServiceCatalogEntry {
  id: string;
  name: string;
  description: string | null;
  defaultPrice: number;
  category: string | null;
  estimatedMinutes: number | null;
  isActive: boolean;
  version: number;
}

export interface ProductCatalogEntry {
  id: string;
  name: string;
  description: string | null;
  sku: string | null;
  defaultPrice: number;
  category: string | null;
  brand: string | null;
  isActive: boolean;
  version: number;
}
