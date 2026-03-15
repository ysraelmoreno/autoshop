import { api } from "../../../lib/api";
import type {
  AddItemDto,
  ClientSummary,
  CreateClientDto,
  CreateCustomerVehicleDto,
  CreateServiceOrderDto,
  CustomerVehicleSummary,
  InventoryItemSummary,
  ServiceCatalogEntry,
  ProductCatalogEntry,
  ServiceOrderResponse,
} from "../types";

export const serviceOrderService = {
  create: (dto: CreateServiceOrderDto) =>
    api.post<ServiceOrderResponse>("/service-orders", dto),

  addItem: (orderId: string, dto: AddItemDto) =>
    api.post<ServiceOrderResponse>(`/service-orders/${orderId}/items`, dto),

  list: () => api.get<ServiceOrderResponse[]>("/service-orders"),

  getById: (id: string) =>
    api.get<ServiceOrderResponse>(`/service-orders/${id}`),

  approve: (id: string, params?: { approvedBy?: string; approvalChannel?: string }) =>
    api.post<ServiceOrderResponse>(`/service-orders/${id}/approve`, params ?? {}),

  startProgress: (id: string) =>
    api.post<ServiceOrderResponse>(`/service-orders/${id}/start`, {}),

  complete: (id: string) =>
    api.post<ServiceOrderResponse>(`/service-orders/${id}/complete`, {}),

  cancel: (id: string) =>
    api.post<ServiceOrderResponse>(`/service-orders/${id}/cancel`, {}),

  assignEmployee: (orderId: string, employeeId: string) =>
    api.patch<ServiceOrderResponse>(`/service-orders/${orderId}/assign`, {
      employeeId,
    }),
};

export const clientService = {
  list: () => api.get<ClientSummary[]>("/clients"),
  create: (dto: CreateClientDto) =>
    api.post<ClientSummary>("/clients", dto),
};

export const customerVehicleService = {
  listByClient: (clientId: string) =>
    api.get<CustomerVehicleSummary[]>(
      `/customer-vehicles?clientId=${clientId}`,
    ),
  create: (dto: CreateCustomerVehicleDto) =>
    api.post<CustomerVehicleSummary>("/customer-vehicles", dto),
};

export const inventoryService = {
  list: () => api.get<InventoryItemSummary[]>("/inventory"),
};

export const serviceCatalogService = {
  list: () => api.get<ServiceCatalogEntry[]>("/services"),
  getById: (id: string) => api.get<ServiceCatalogEntry>(`/services/${id}`),
};

export const productCatalogService = {
  list: () => api.get<ProductCatalogEntry[]>("/products"),
  getById: (id: string) => api.get<ProductCatalogEntry>(`/products/${id}`),
};
