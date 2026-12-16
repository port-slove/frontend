import { queryOptions } from "@tanstack/react-query";

import { apiClient } from "./client";

export interface XaiContributionItem {
  key: string;
  label: string;
  pct: number;
}

export interface XaiStepTimelineItem {
  step: number;
  minutes_ago: number;
  nll: number;
  error_m: number;
  is_spike: boolean;
}

export interface XaiPredictionEllipse {
  center_lat: number;
  center_lon: number;
  radius_m: number;
  actual_lat: number;
  actual_lon: number;
  deviation_m: number;
  outside_95_ci: boolean;
}

export interface XaiAttentionWeightItem {
  step: number;
  label: string;
  weight_pct: number;
}

export interface VesselXaiResponse {
  mmsi: number;
  contributions: XaiContributionItem[];
  step_timeline: XaiStepTimelineItem[];
  prediction_ellipse: XaiPredictionEllipse;
  attention_weights: XaiAttentionWeightItem[];
  spike_step: number;
  spike_delta: number;
}

export interface ReliabilityBriefingResponse {
  mmsi: number;
  briefing: string;
  recommended_action: string;
  recommended_action_label: string;
  source_mode: string;
  model: string;
}

export type ActionDraftType = "vts_radio" | "radar_override" | "false_positive" | "coast_guard";

export interface ActionDraftResponse {
  mmsi: number;
  action_type: ActionDraftType;
  draft: string;
  source_mode: string;
  model: string;
}

export interface CaptainCopilotPayload {
  dispatch_id?: number | null;
  question: string;
  proposed_speed_kn?: number | null;
}

export interface CaptainCopilotResponse {
  answer: string;
  source_mode: string;
  model: string;
}

export interface ShiftReportResponse {
  report: string;
  source_mode: string;
  model: string;
}

export type VesselFilterStatus = "all" | "under_way" | "stationary" | "verification_required";

export interface VesselFilterResponse {
  status: VesselFilterStatus;
  max_score: number | null;
  min_score: number | null;
  keyword: string;
  source_mode: string;
  model: string;
}

// Allow both gateway attempts to finish before the browser cancels the request.
const gatewayRequestConfig = { timeout: 25_000 };

export const llmApi = {
  vesselXai: (mmsi: number) =>
    apiClient.get<VesselXaiResponse>(`/v1/ops/vessels/${mmsi}/xai`).then((r) => r.data),
  reliabilityBriefing: (mmsi: number) =>
    apiClient
      .post<ReliabilityBriefingResponse>(
        "/v1/llm/reliability-briefing",
        { mmsi },
        gatewayRequestConfig,
      )
      .then((r) => r.data),
  actionDraft: (mmsi: number, action_type: ActionDraftType) =>
    apiClient
      .post<ActionDraftResponse>(
        "/v1/llm/action-draft",
        { mmsi, action_type },
        gatewayRequestConfig,
      )
      .then((r) => r.data),
  captainCopilot: (payload: CaptainCopilotPayload) =>
    apiClient.post<CaptainCopilotResponse>("/v1/llm/captain-copilot", payload).then((r) => r.data),
  shiftReport: (shift_label = "주간 관제 교대") =>
    apiClient
      .post<ShiftReportResponse>("/v1/llm/shift-report", { shift_label })
      .then((r) => r.data),
  vesselFilter: (query: string) =>
    apiClient
      .post<VesselFilterResponse>("/v1/llm/vessel-filter", { query }, gatewayRequestConfig)
      .then((r) => r.data),
};

export const llmQueries = {
  all: () => ["llm"] as const,
  xai: (mmsi: number) =>
    queryOptions({
      queryKey: [...llmQueries.all(), "xai", mmsi],
      queryFn: () => llmApi.vesselXai(mmsi),
      enabled: Number.isFinite(mmsi) && mmsi > 0,
    }),
  briefing: (mmsi: number) =>
    queryOptions({
      queryKey: [...llmQueries.all(), "briefing", mmsi],
      queryFn: () => llmApi.reliabilityBriefing(mmsi),
      enabled: Number.isFinite(mmsi) && mmsi > 0,
    }),
  captainBriefing: (currentSpeedKn: string, recommendedSpeedKn: string) =>
    queryOptions({
      queryKey: [
        ...llmQueries.all(),
        "captain-copilot",
        "init",
        currentSpeedKn,
        recommendedSpeedKn,
      ],
      queryFn: () =>
        llmApi.captainCopilot({
          dispatch_id: null,
          question: `${currentSpeedKn}kn에서 ${recommendedSpeedKn}kn로 감속해야 하는 이유를 선장 관점에서 요약해 주세요.`,
          proposed_speed_kn: Number(recommendedSpeedKn) || null,
        }),
    }),
};
