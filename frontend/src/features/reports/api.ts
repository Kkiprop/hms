import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { DashboardReport, DiseaseTrendRow, PatientStatsReportRow, RevenueReportRow } from "@/types";

export function useDashboardReport() {
  return useQuery({
    queryKey: ["report-dashboard"],
    queryFn: async () => {
      const { data } = await api.get<DashboardReport>("/reports/dashboard/");
      return data;
    },
  });
}

export function useRevenueReport() {
  return useQuery({
    queryKey: ["report-revenue"],
    queryFn: async () => {
      const { data } = await api.get<RevenueReportRow[]>("/reports/revenue/");
      return data;
    },
  });
}

export function usePatientStatsReport() {
  return useQuery({
    queryKey: ["report-patients"],
    queryFn: async () => {
      const { data } = await api.get<PatientStatsReportRow[]>("/reports/patients/");
      return data;
    },
  });
}

export function useDiseaseTrendReport() {
  return useQuery({
    queryKey: ["report-diseases"],
    queryFn: async () => {
      const { data } = await api.get<DiseaseTrendRow[]>("/reports/diseases/");
      return data;
    },
  });
}