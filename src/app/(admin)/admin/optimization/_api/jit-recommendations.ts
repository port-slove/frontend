import { queryOptions } from "@tanstack/react-query";

import { apiClient } from "@/shared/api/client";
import { ADMIN_PORT, type PortCode } from "@/app/(admin)/admin/_api/mvp";
import type { JitResult } from "./jit";

export interface JitRecommendationItem {
  mmsi: number;
  ais_source_mode: "live";
  ais_observed_at_utc: string | null;
  ais_received_at_utc: string;
  ais_position_status: string;
  distance_to_port_nm: number;
  sog_kn: number;
  operational_recommendation_status: "held";
  target_eta: string | null;
  status: "available" | "held" | "unavailable" | "infeasible";
  reason: string | null;
  /** 잔여 거리 0 이하 등 계산 자체를 못 한 경우 null */
  jit: JitResult | null;
}

export interface JitRecommendationPage {
  source_mode: "simulation";
  port: PortCode;
  evaluated_at_utc: string;
  page: number;
  page_size: number;
  total: number;
  has_next: boolean;
  items: JitRecommendationItem[];
}

// 백엔드 page_size 상한(Query(..., le=50)). 적격 선박 수가 보통 이보다 훨씬 적어서
// 한 페이지로 전체를 받아 거리순 맨 앞을 "자동 선택", 나머지는 MMSI로 찾아 씁니다.
const MAX_PAGE_SIZE = 50;

export const jitRecommendationQueries = {
  all: () => ["jit-recommendations"] as const,
  list: (port: PortCode = ADMIN_PORT) =>
    queryOptions({
      queryKey: [...jitRecommendationQueries.all(), port],
      queryFn: () =>
        apiClient
          .get<JitRecommendationPage>("/v1/mvp/jit-recommendations", {
            params: { port, page: 1, page_size: MAX_PAGE_SIZE },
          })
          .then((res) => res.data),
      staleTime: 15_000,
    }),
};
