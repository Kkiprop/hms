import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApiListResponse, Drug, PrescriptionDispense } from "@/types";

export function useDrugs() {
  return useQuery({
    queryKey: ["drugs"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Drug>>("/pharmacy/drugs/");
      return data.results;
    },
  });
}

export function useDrugAlerts() {
  return useQuery({
    queryKey: ["drug-alerts"],
    queryFn: async () => {
      const { data } = await api.get<Drug[]>("/pharmacy/drugs/alerts/");
      return data;
    },
  });
}

export function useDispenses() {
  return useQuery({
    queryKey: ["dispenses"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<PrescriptionDispense>>("/pharmacy/dispenses/");
      return data.results;
    },
  });
}

export function useCreateDrug() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; generic_name: string; category: string; stock_quantity: number; reorder_level: number; batch_number: string; expiry_date: string; supplier?: number | null; unit_price: string }) => api.post("/pharmacy/drugs/", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drugs"] });
      queryClient.invalidateQueries({ queryKey: ["drug-alerts"] });
    },
  });
}

export function useCreateDispense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { prescription: number; drug: number; dispensed_by: number; quantity_dispensed: number; instructions: string; status: string }) => api.post("/pharmacy/dispenses/", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dispenses"] });
      queryClient.invalidateQueries({ queryKey: ["drugs"] });
      queryClient.invalidateQueries({ queryKey: ["drug-alerts"] });
    },
  });
}