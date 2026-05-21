import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApiListResponse, AuthToken, BlacklistedToken, Group, OutstandingToken, User } from "@/types";

export function useUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<User>>("/auth/users/");
      return data.results;
    },
  });
}

export function useGroups() {
  return useQuery({
    queryKey: ["admin-groups"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<Group>>("/auth/groups/");
      return data.results;
    },
  });
}

export function useAuthTokens() {
  return useQuery({
    queryKey: ["admin-tokens"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<AuthToken>>("/auth/tokens/");
      return data.results;
    },
  });
}

export function useOutstandingTokens() {
  return useQuery({
    queryKey: ["admin-outstanding-tokens"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<OutstandingToken>>("/auth/outstanding-tokens/");
      return data.results;
    },
  });
}

export function useBlacklistedTokens() {
  return useQuery({
    queryKey: ["admin-blacklisted-tokens"],
    queryFn: async () => {
      const { data } = await api.get<ApiListResponse<BlacklistedToken>>("/auth/blacklisted-tokens/");
      return data.results;
    },
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { email: string; first_name: string; last_name: string; role: string; phone_number?: string; password: string }) => api.post("/auth/users/", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; permissions?: number[] }) => api.post("/auth/groups/", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-groups"] }),
  });
}

export function useCreateAuthToken() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { user: number }) => api.post("/auth/tokens/", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-tokens"] }),
  });
}

export function useBlacklistToken() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { token: number }) => api.post("/auth/blacklisted-tokens/", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blacklisted-tokens"] });
      queryClient.invalidateQueries({ queryKey: ["admin-outstanding-tokens"] });
    },
  });
}