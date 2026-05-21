import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApiListResponse, InsuranceClaim, Invoice, Payment, ServiceCatalog } from "@/types";

export function useServiceCatalog() {
  return useQuery({
    queryKey: ["billing-services"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<ServiceCatalog>>("/billing/services/");
      return data.results;
    },
  });
}

export function useInvoices() {
  return useQuery({
    queryKey: ["billing-invoices"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Invoice>>("/billing/invoices/");
      return data.results;
    },
  });
}

export function usePayments() {
  return useQuery({
    queryKey: ["billing-payments"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Payment>>("/billing/payments/");
      return data.results;
    },
  });
}

export function useClaims() {
  return useQuery({
    queryKey: ["billing-claims"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<InsuranceClaim>>("/billing/claims/");
      return data.results;
    },
  });
}