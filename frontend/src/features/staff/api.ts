import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApiListResponse, Department, Shift, StaffProfile } from "@/types";

export function useDepartments() {
  return useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Department>>("/staff/departments/");
      return data.results;
    },
  });
}

export function useStaffProfiles() {
  return useQuery({
    queryKey: ["staff-profiles"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<StaffProfile>>("/staff/profiles/");
      return data.results;
    },
  });
}

export function useShifts() {
  return useQuery({
    queryKey: ["staff-shifts"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Shift>>("/staff/shifts/");
      return data.results;
    },
  });
}