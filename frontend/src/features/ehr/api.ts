import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApiListResponse, Prescription } from "@/types";

export function usePrescriptions(patient?: number) {
  return useQuery({
    queryKey: ["prescriptions", patient],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Prescription>>("/ehr/prescriptions/", {
        params: patient ? { patient } : undefined,
      });
      return data.results;
    },
  });
}