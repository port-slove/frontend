import { queryOptions } from "@tanstack/react-query";

import { apiClient } from "@/shared/api/client";

export type AiAlertLevel = "NORMAL" | "WARNING" | "CRITICAL";

export type AiAnalysisStatus =
  "ok" | "unavailable" | "rejected_input" | "not_judged_invalid_position" | (string & {});

export interface AiAnalysis {
  source_mode: "live";
  model: string;
  mmsi: string;
  status: AiAnalysisStatus;
  alert_level: AiAlertLevel | null;
  reason: string | null;
  reason_ko: string | null;
  accepted: boolean | null;
  nll_score: number | null;
  pred_next_lat: number | null;
  pred_next_lon: number | null;
  observed_at: string | null;
  computed_at: string;
  latency_ms: number | null;
  recommendation_status: "held";
}

export interface AiAnalysisResponse {
  analyses: AiAnalysis[];
}

export interface AiAnalysisHistoryRow {
  mmsi: string;
  port_code: string;
  observed_at_utc: string | null;
  received_at_utc: string;
  computed_at_utc: string;
  latency_ms: number | null;
  status: AiAnalysisStatus;
  alert_level: AiAlertLevel | null;
  reason: string | null;
  nll_score: number | null;
  pred_next_lat: number | null;
  pred_next_lon: number | null;
  model: string;
  source_mode: "live";
}

export interface AiAnalysisHistoryResponse {
  source_mode: "live";
  mmsi: string;
  rows: AiAnalysisHistoryRow[];
}

const REFETCH_INTERVAL = 60 * 1000;

export const aiAnalysisQueries = {
  all: () => ["ai-analysis"] as const,
  latest: () =>
    queryOptions({
      queryKey: [...aiAnalysisQueries.all(), "latest"],
      queryFn: () => apiClient.get<AiAnalysisResponse>("/v1/ais/analysis").then((res) => res.data),
      refetchInterval: REFETCH_INTERVAL,
    }),
  history: (mmsi: number, limit = 20) =>
    queryOptions({
      queryKey: [...aiAnalysisQueries.all(), "history", mmsi, limit],
      queryFn: () =>
        apiClient
          .get<AiAnalysisHistoryResponse>("/v1/ais/analysis/history", { params: { mmsi, limit } })
          .then((res) => res.data),
      refetchInterval: REFETCH_INTERVAL,
    }),
};

const AI_REASON_LABELS: Record<string, string> = {
  out_of_order: "시각 역전 입력",
  too_close: "동일 시각 근접 중복 입력",
  teleport_speed: "비정상 순간이동 감지",
  stationary_sog_spike: "정지 상태 고속 스파이크",
  severe_bracket_mismatch: "속도-위치 심각 불일치",
  sustained_sog_mismatch: "정지 중 속도계 오류 의심",
  trajectory_anomaly: "비정상 항적 패턴 감지",
  normal: "정상 운항",
};

const AI_STATUS_LABELS: Record<string, string> = {
  unavailable: "AI 서버 응답 실패",
  rejected_input: "입력 형식 거부",
  not_judged_invalid_position: "위치 무효로 판정 제외",
};

export function aiReasonLabel(status: AiAnalysisStatus, reason: string | null) {
  if (status !== "ok") {
    if (AI_STATUS_LABELS[status]) return AI_STATUS_LABELS[status];
    if (status.startsWith("not_judged_")) {
      const code = status.slice("not_judged_".length);
      return `판정 제외 · ${AI_REASON_LABELS[code] ?? code}`;
    }
    return status;
  }
  if (!reason) return "사유 없음";
  return AI_REASON_LABELS[reason] ?? reason;
}

export const AI_LEVEL_LABELS: Record<AiAlertLevel, string> = {
  NORMAL: "정상",
  WARNING: "주의",
  CRITICAL: "위험",
};

export function aiLevelTone(level: AiAlertLevel | null) {
  if (level === "CRITICAL") return "error" as const;
  if (level === "WARNING") return "warning" as const;
  if (level === "NORMAL") return "success" as const;
  return "neutral" as const;
}

export function isAiAlert(analysis: AiAnalysis) {
  return (
    analysis.status === "ok" &&
    (analysis.alert_level === "WARNING" || analysis.alert_level === "CRITICAL")
  );
}

export function toAiAnalysisMap(response: AiAnalysisResponse | undefined) {
  const map = new Map<number, AiAnalysis>();
  for (const analysis of response?.analyses ?? []) map.set(Number(analysis.mmsi), analysis);
  return map;
}
