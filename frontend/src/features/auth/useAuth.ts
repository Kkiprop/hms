import { createContext, createElement, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { api } from "@/lib/api";
import type { User } from "@/types";

const ACCESS_TOKEN_KEY = "hms.accessToken";
const REFRESH_TOKEN_KEY = "hms.refreshToken";
const USER_KEY = "hms.user";

interface AuthContextValue {
  token: string | null;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => window.localStorage.getItem(ACCESS_TOKEN_KEY));
  const [user, setUser] = useState<User | null>(() => {
    const stored = window.localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });

  const logout = async () => {
    const refresh = window.localStorage.getItem(REFRESH_TOKEN_KEY);
    if (refresh) {
      try {
        await api.post("/auth/logout/", { refresh });
      } catch {
        // ignore logout failures for expired tokens
      }
    }
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response: any) => response,
      async (error: any) => {
        if (error.response?.status !== 401) {
          return Promise.reject(error);
        }

        const refresh = window.localStorage.getItem(REFRESH_TOKEN_KEY);
        if (!refresh) {
          logout();
          return Promise.reject(error);
        }

        try {
          const { data } = await api.post("/auth/refresh/", { refresh });
          window.localStorage.setItem(ACCESS_TOKEN_KEY, data.access);
          setToken(data.access);
          error.config.headers.Authorization = `Bearer ${data.access}`;
          return api.request(error.config);
        } catch {
          logout();
          return Promise.reject(error);
        }
      },
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await api.post("/auth/login/", { email, password });
    window.localStorage.setItem(ACCESS_TOKEN_KEY, data.access);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, data.refresh);
    window.localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.access);
    setUser(data.user);
  };

  const value = useMemo(() => ({ token, user, login, logout }), [token, user]);

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
