import { queryOptions } from "@tanstack/react-query";

import type { ChipTone } from "@/shared/ui";

import { apiClient } from "./client";

export interface BerthTimelineVessel {
  order: number;
  vessel_name: string;
  mmsi: string;
  speed: string;
  eta: string;
  target_eta: string;
  acceptance: { label: string; tone: ChipTone };
}

export interface BerthTimelineEntry {
  berth: string;
  state: string;
  available_at: string | null;
  planned_at: string | null;
  progress: number;
  delayed: boolean;
  vessel: BerthTimelineVessel | null;
}

export interface BerthTimelineResponse {
  berths: BerthTimelineEntry[];
}

export type HistoryResult = "수용" | "조정 요청" | "수용 불가" | "자동 보류" | "미응답";

export interface HistoryStatItem {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
}

export interface HistoryRowItem {
  id: number;
  sent_at: string;
  sent_at_utc: string;
  name: string;
  mmsi: number;
  recommendation: string;
  target_eta: string;
  result: HistoryResult;
  response: string;
  owner: string;
  note: string;
}

export interface RecommendationHistoryResponse {
  stats: HistoryStatItem[];
  rows: HistoryRowItem[];
}

export interface CaptainRecommendationDto {
  id: number;
  vessel_name: string;
  imo: string;
  mmsi: number;
  berth: string;
  sender: { org: string; person: string };
  received_at: string;
  recommended_speed: string;
  current_speed: string;
  speed_delta: string;
  target_eta: string;
  current_eta: string;
  distance_nm: string;
  fuel_saved: string;
  co2_saved: string;
  status: string;
  note: string;
}

export interface CaptainRecommendationResponse {
  recommendation: CaptainRecommendationDto | null;
  history: { time: string; label: string }[];
}

export interface CaptainRespondPayload {
  option: "accept" | "adjust" | "reject";
  note?: string;
}

export interface CaptainRespondResult {
  id: number;
  status: string;
  result_label: string;
  responded_at: string;
  note: string;
}

export interface DispatchRecommendationPayload {
  /** 멱등키. 매 전송 시도마다 새로 발급(crypto.randomUUID()) */
  request_id: string;
  source_mode: "live";
  port: "incheon" | "busan";
  mmsi: number;
  vessel_name?: string | null;
  imo?: string | null;
  berth?: string | null;
  current_speed_kn: number;
  recommended_speed_kn: number;
  /** ISO 8601, 타임존 포함 */
  eta: string;
  /** ISO 8601, 타임존 포함 */
  target_eta: string;
  distance_nm: number;
  fuel_saved_t: number;
  co2_saved_t: number;
  note?: string | null;
}

export interface DispatchReceipt {
  id: number;
  mmsi: number;
  status: string;
  sent_at_utc: string;
  target_eta_utc: string;
}

export const opsApi = {
  berthTimeline: () =>
    apiClient.get<BerthTimelineResponse>("/v1/ops/berth-timeline").then((r) => r.data),
  recommendationHistory: () =>
    apiClient
      .get<RecommendationHistoryResponse>("/v1/ops/recommendations/history")
      .then((r) => r.data),
  captainRecommendation: () =>
    apiClient
      .get<CaptainRecommendationResponse>("/v1/ops/captain/recommendation")
      .then((r) => r.data),
  respondCaptainRecommendation: (dispatchId: number, payload: CaptainRespondPayload) =>
    apiClient
      .post<CaptainRespondResult>(`/v1/ops/captain/recommendations/${dispatchId}/respond`, payload)
      .then((r) => r.data),
  dispatchRecommendation: (payload: DispatchRecommendationPayload) =>
    apiClient.post<DispatchReceipt>("/v1/ops/recommendations", payload).then((r) => r.data),
};

export const opsQueries = {
  all: () => ["ops"] as const,
  berthTimeline: () =>
    queryOptions({
      queryKey: [...opsQueries.all(), "berth-timeline"],
      queryFn: opsApi.berthTimeline,
    }),
  recommendationHistory: () =>
    queryOptions({
      queryKey: [...opsQueries.all(), "recommendations", "history"],
      queryFn: opsApi.recommendationHistory,
    }),
  captainRecommendation: () =>
    queryOptions({
      queryKey: [...opsQueries.all(), "captain", "recommendation"],
      queryFn: opsApi.captainRecommendation,
    }),
};
