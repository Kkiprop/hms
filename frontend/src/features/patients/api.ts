import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApiListResponse, DepartmentPatient, Patient, PatientJourneyResponse } from "@/types";

export function usePatients(search = "") {
  return useQuery({
    queryKey: ["patients", search],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Patient>>("/patients/", {
        params: search ? { search } : undefined,
      });
      return data.results;
    },
  });
}

export function usePatientDetail(id?: string) {
  return useQuery({
    queryKey: ["patient", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await api.get<Patient | DepartmentPatient>(`/patients/${id}/`);
      return data;
    },
  });
}

export function usePatientLookup(patientId?: string) {
  return useQuery({
    queryKey: ["patient-lookup", patientId],
    enabled: Boolean(patientId),
    queryFn: async () => {
      const { data } = await api.get<DepartmentPatient>("/patients/lookup/", {
        params: { patient_id: patientId },
      });
      return data;
    },
  });
}

export function usePatientJourney(patientId?: string) {
  return useQuery({
    queryKey: ["patient-journey", patientId],
    enabled: Boolean(patientId),
    queryFn: async () => {
      const { data } = await api.get<PatientJourneyResponse>("/ehr/journey/", {
        params: { patient_id: patientId },
      });
      return data;
    },
  });
}
