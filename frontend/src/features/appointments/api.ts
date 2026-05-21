import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApiListResponse, Appointment, DoctorAvailability } from "@/types";

export function useAppointments() {
  return useQuery({
    queryKey: ["appointments"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Appointment>>("/appointments/");
      return data.results;
    },
  });
}

export function useAppointmentQueue(doctor?: string, scheduledDate?: string) {
  return useQuery({
    queryKey: ["appointment-queue", doctor, scheduledDate],
    queryFn: async () => {
      const { data } = await api.get<Appointment[]>("/appointments/queue/", {
        params: { doctor, scheduled_date: scheduledDate },
      });
      return data;
    },
  });
}

export function useDoctorAvailabilities() {
  return useQuery({
    queryKey: ["doctor-availabilities"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<DoctorAvailability>>("/appointments/availability/");
      return data.results;
    },
  });
}
