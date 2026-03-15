import { api } from "../../../lib/api";
import type {
  InventoryItem,
  CreateInventoryItemDto,
  UpdateInventoryItemDto,
} from "../types";

export const inventoryService = {
  list: () => api.get<InventoryItem[]>("/inventory"),

  getById: (id: string) => api.get<InventoryItem>(`/inventory/${id}`),

  create: (dto: CreateInventoryItemDto) =>
    api.post<InventoryItem>("/inventory", dto),

  update: (id: string, dto: UpdateInventoryItemDto) =>
    api.patch<InventoryItem>(`/inventory/${id}`, dto),

  delete: (id: string) => api.delete(`/inventory/${id}`),
};
