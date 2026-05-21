import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApiListResponse, TestCatalog, TestOrder, TestResult } from "@/types";

export function useTestCatalog() {
  return useQuery({
    queryKey: ["lab-catalog"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<TestCatalog>>("/laboratory/catalog/");
      return data.results;
    },
  });
}

export function useTestOrders() {
  return useQuery({
    queryKey: ["lab-orders"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<TestOrder>>("/laboratory/orders/");
      return data.results;
    },
  });
}

export function useTestResults() {
  return useQuery({
    queryKey: ["lab-results"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<TestResult>>("/laboratory/results/");
      return data.results;
    },
  });
}

export function useCreateTestCatalog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { code: string; name: string; category: string; sample_type: string; price: string; turnaround_hours: number }) => api.post("/laboratory/catalog/", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lab-catalog"] }),
  });
}

export function useCreateTestOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { patient: number; visit?: number | null; ordered_by: number; test: number; status: string; clinical_notes: string }) => api.post("/laboratory/orders/", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lab-orders"] }),
  });
}

export function useCreateTestResult() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { order: number; reviewed_by?: number | null; summary: string; result_data: Record<string, unknown>; verified_at?: string | null }) => api.post("/laboratory/results/", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lab-results"] }),
  });
}