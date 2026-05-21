import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApiListResponse, InventoryItem, StockMovement, Supplier } from "@/types";

export function useSuppliers() {
  return useQuery({
    queryKey: ["suppliers"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Supplier>>("/inventory/suppliers/");
      return data.results;
    },
  });
}

export function useInventoryItems() {
  return useQuery({
    queryKey: ["inventory-items"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<InventoryItem>>("/inventory/items/");
      return data.results;
    },
  });
}

export function useLowStockItems() {
  return useQuery({
    queryKey: ["inventory-low-stock"],
    queryFn: async () => {
      const { data } = await api.get<InventoryItem[]>("/inventory/items/low_stock/");
      return data;
    },
  });
}

export function useStockMovements() {
  return useQuery({
    queryKey: ["stock-movements"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<StockMovement>>("/inventory/movements/");
      return data.results;
    },
  });
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; contact_person?: string; phone_number?: string; email?: string; address?: string }) => api.post("/inventory/suppliers/", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
  });
}

export function useCreateInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { sku: string; name: string; item_type: string; category: string; unit: string; stock_on_hand: string; reorder_level: string; supplier?: number | null; location?: string; notes?: string }) => api.post("/inventory/items/", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory-items"] });
      queryClient.invalidateQueries({ queryKey: ["inventory-low-stock"] });
    },
  });
}

export function useCreateStockMovement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { item: number; movement_type: string; quantity: string; reference?: string; notes?: string }) => api.post("/inventory/movements/", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
      queryClient.invalidateQueries({ queryKey: ["inventory-items"] });
      queryClient.invalidateQueries({ queryKey: ["inventory-low-stock"] });
    },
  });
}