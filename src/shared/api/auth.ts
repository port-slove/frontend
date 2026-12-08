import { queryOptions } from "@tanstack/react-query";

import { apiClient, clearAccessToken, setAccessToken } from "./client";

export type UserRole = "admin" | "captain";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  vessel_mmsi: number | null;
  created_at_utc: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  password: string;
  name: string;
  vessel_mmsi?: number | null;
}

export interface UpdateUserRolePayload {
  role: UserRole;
  vessel_mmsi?: number | null;
}

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>("/v1/auth/login", payload);
    setAccessToken(data.access_token);
    return data;
  },
  async signup(payload: SignupPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>("/v1/auth/signup", payload);
    setAccessToken(data.access_token);
    return data;
  },
  async logout(): Promise<void> {
    try {
      await apiClient.post("/v1/auth/logout");
    } finally {
      clearAccessToken();
    }
  },
  async me(): Promise<AuthUser> {
    const { data } = await apiClient.get<AuthUser>("/v1/auth/me");
    return data;
  },
  async listUsers(): Promise<AuthUser[]> {
    const { data } = await apiClient.get<AuthUser[]>("/v1/auth/users");
    return data;
  },
  async updateUserRole(userId: number, payload: UpdateUserRolePayload): Promise<AuthUser> {
    const { data } = await apiClient.patch<AuthUser>(`/v1/auth/users/${userId}/role`, payload);
    return data;
  },
};

export const authQueries = {
  all: () => ["auth"] as const,
  me: () =>
    queryOptions({
      queryKey: [...authQueries.all(), "me"],
      queryFn: authApi.me,
      retry: false,
      staleTime: 60_000,
    }),
  users: () =>
    queryOptions({
      queryKey: [...authQueries.all(), "users"],
      queryFn: authApi.listUsers,
      retry: false,
    }),
};
