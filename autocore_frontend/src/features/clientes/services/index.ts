import { api } from "../../../lib/api";
import type {
  Client,
  CreateClientDto,
  UpdateClientDto,
  CustomerVehicleSummary,
  CreateCustomerVehicleDto,
  ClientServiceOrder,
} from "../types";

export const clientsService = {
  list: () => api.get<Client[]>("/clients"),

  getById: (id: string) => api.get<Client>(`/clients/${id}`),

  getByDocument: (document: string) =>
    api.get<Client>(`/clients/by-document/${document}`),

  create: (dto: CreateClientDto) => api.post<Client>("/clients", dto),

  update: (id: string, dto: UpdateClientDto) =>
    api.put<Client>(`/clients/${id}`, dto),

  delete: (id: string) => api.delete(`/clients/${id}`),

  listVehicles: (clientId: string) =>
    api.get<CustomerVehicleSummary[]>(
      `/customer-vehicles?clientId=${clientId}`,
    ),

  createVehicle: (dto: CreateCustomerVehicleDto) =>
    api.post<CustomerVehicleSummary>("/customer-vehicles", dto),

  listOrders: (clientId: string, limit = 10) =>
    api.get<ClientServiceOrder[]>(
      `/service-orders?clientId=${clientId}&limit=${limit}`,
    ),
};
