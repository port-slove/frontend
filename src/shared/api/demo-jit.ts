import { queryOptions } from "@tanstack/react-query";

import { apiClient } from "./client";

export interface DemoJitItem {
  mmsi: number;
  vessel_name: string;
  sog_kn: number;
  jit: {
    recommended_speed_kn: number;
    eta: string;
    target_eta: string;
    current_wait_hours: number;
    recommended_wait_hours: number;
    current_fuel_t: number;
    recommended_fuel_t: number;
    inputs: { co2_t_per_fuel_t: number };
    fuel_saved_t: number;
    co2_saved_t: number;
  };
  status: "ready" | "pending" | "accepted" | "rejected";
}

export type DemoResponse = "accept" | "reject";

export const demoJitQueries = {
  list: () =>
    queryOptions({
      queryKey: ["demo-jit", "list"],
      queryFn: async () => (await apiClient.get<{ items: DemoJitItem[] }>("/v1/demo/jit")).data,
      retry: false,
    }),
  captain: (userId: number) =>
    queryOptions({
      queryKey: ["demo-jit", "captain", userId],
      queryFn: async () =>
        (await apiClient.get<{ item: DemoJitItem | null }>("/v1/demo/captain")).data,
      refetchInterval: 10_000,
      retry: false,
    }),
};

export const demoJitApi = {
  approve: (mmsi: number) => apiClient.post(`/v1/demo/jit/${mmsi}/approve`),
  respond: (action: DemoResponse) => apiClient.post("/v1/demo/captain/respond", { action }),
};
