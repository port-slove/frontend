import type { ReliabilityBriefingResponse, VesselXaiResponse } from "@/shared/api/llm";
import type { CaptainRecommendationDto } from "@/shared/api/ops";

import type {
  ArrivalQueueItem,
  BerthStatus,
  DashboardAlert,
  DashboardKpi,
  SeaState,
  VesselMapPoint,
} from "@/app/(admin)/admin/_components/dashboard/types";
import type { ReceiveHistoryItem } from "@/app/(captain)/captain/_components/types";

/*
 * 랜딩 화면 예시에 넣는 고정 값입니다. 실제 화면 컴포넌트에 그대로 넘기므로
 * 실제 API 응답·화면 타입을 따릅니다. 수치는 발표 자료의 시연 시나리오를 기준으로 합니다.
 * 랜딩(공개 페이지) 전용이며 실제 화면의 데이터 경로에서는 쓰지 않습니다.
 */

/**
 * 화면 예시를 실제 크기로 그릴 캔버스 크기(px).
 * 서버 컴포넌트(랜딩)에서 읽으므로 "use client" 파일이 아닌 이곳에 둡니다.
 */
export const ADMIN_PREVIEW_SIZE = { width: 1440, height: 980 } as const;
export const CAPTAIN_PREVIEW_SIZE = { width: 1440, height: 940 } as const;

/** 예시 화면의 "지금" (KST 14:35) */
export const PREVIEW_NOW_MS = Date.parse("2026-12-16T05:35:00Z");

// ── 항만관리자 운영 현황 ───────────────────────────────

export const previewKpis: DashboardKpi[] = [
  { id: "approaching", label: "접근 선박", value: "18", unit: "척", sub: "항만 30해리 이내" },
  { id: "anchored", label: "묘박 대기", value: "4", unit: "척", sub: "평균 대기 6h 30m" },
  { id: "acceptance", label: "권고 수용률", value: "82", unit: "%", sub: "권고 22건, 보류 2건" },
  { id: "fuel", label: "절감 연료", value: "3.5", unit: "t", sub: "CO₂ 10.9 tCO₂ 감축" },
];

export const previewAlerts: DashboardAlert[] = [
  {
    id: "440123456",
    href: "/admin/reliability?mmsi=440123456",
    severity: "error",
    title: "연속 위치 점프 감지",
    vesselName: "SEOHAE STAR",
    mmsi: "MMSI 440123456",
    score: 32,
    time: "14:35",
  },
  {
    id: "440100001",
    href: "/admin/reliability?mmsi=440100001",
    severity: "error",
    title: "보고 속력 불일치",
    vesselName: "HANBIT PIONEER",
    mmsi: "MMSI 440100001",
    score: 38,
    time: "14:31",
  },
  {
    id: "440100007",
    href: "/admin/reliability?mmsi=440100007",
    severity: "warning",
    title: "AI 주의: 비정상 항적 패턴 감지",
    vesselName: "GEUMJEONG 7",
    mmsi: "MMSI 440100007",
    time: "14:20",
  },
];

export const previewBerths: BerthStatus[] = [
  { berth: "3부두 B1", state: "하역 중", availableAt: "15:30", progress: 82 },
  {
    berth: "3부두 B2",
    state: "지연 예측",
    availableAt: "16:30",
    plannedAt: "16:00",
    progress: 64,
    delayed: true,
  },
  { berth: "4부두 B1", state: "가용", progress: 0 },
  { berth: "4부두 B2", state: "하역 중", availableAt: "17:40", progress: 35 },
];

export const previewArrivals: ArrivalQueueItem[] = [
  {
    order: 1,
    vesselName: "HANBIT PIONEER",
    imo: "MMSI 440100001",
    eta: "15:10",
    targetEta: "15:40",
    speed: "11.2 kn",
    berth: "3부두 B1",
    acceptance: { label: "수용", tone: "success" },
  },
  {
    order: 2,
    vesselName: "SEOHAE STAR",
    imo: "MMSI 440123456",
    eta: "16:03",
    targetEta: "16:30",
    speed: "10.2 kn",
    berth: "3부두 B2",
    acceptance: { label: "응답 대기", tone: "warning" },
  },
  {
    order: 3,
    vesselName: "GEUMJEONG 7",
    imo: "MMSI 440100007",
    eta: "16:40",
    targetEta: "16:50",
    speed: "12.0 kn",
    berth: "4부두 B1",
    acceptance: { label: "보류", tone: "error" },
  },
  {
    order: 4,
    vesselName: "NAMHAE GLORY",
    imo: "MMSI 440100012",
    eta: "17:20",
    targetEta: "17:50",
    speed: "9.8 kn",
    berth: "4부두 B2",
    acceptance: { label: "권고 전송", tone: "brand" },
  },
];

export const previewMapPoints: VesselMapPoint[] = [
  { id: "p1", status: "항해 중", latitude: 37.42, longitude: 126.45 },
  { id: "p2", status: "항해 중", latitude: 37.38, longitude: 126.52 },
  { id: "p3", status: "항해 중", latitude: 37.35, longitude: 126.38 },
  { id: "p4", status: "대기 예상", latitude: 37.4, longitude: 126.56 },
  { id: "p5", status: "묘박", latitude: 37.44, longitude: 126.5 },
  { id: "p6", status: "묘박", latitude: 37.37, longitude: 126.46 },
  { id: "p7", status: "검증 필요", latitude: 37.33, longitude: 126.5 },
  { id: "p8", status: "항해 중", latitude: 37.47, longitude: 126.42 },
];

export const previewSeaState: SeaState = {
  source: ["기상청", "14:30 관측"],
  rows: [
    { label: "풍향/풍속", value: "NE 76°  5.0 m/s" },
    { label: "유의파고", value: "0.75 m" },
  ],
};

// ── 선장 도착 권고 (발표 자료 37번 장표 시나리오) ─────────────

export const previewCaptainRecommendation: CaptainRecommendationDto = {
  id: 1,
  vessel_name: "SEOHAE STAR",
  imo: "IMO 1234567",
  mmsi: 440123456,
  berth: "3부두 B2",
  sender: { org: "인천항 VTS", person: "관제 운영자" },
  received_at: "14:36",
  recommended_speed: "10.2",
  current_speed: "13.6",
  speed_delta: "-3.4 kn",
  target_eta: "16:30",
  current_eta: "16:03",
  distance_nm: "42 NM",
  fuel_saved: "8.0 t",
  co2_saved: "24.9 t",
  status: "pending",
  note: "",
};

export const previewCaptainHistory: ReceiveHistoryItem[] = [
  { time: "14:20", title: "입항 순서 확정", meta: ["인천항 VTS"] },
  { time: "14:36", title: "도착 권고 수신", meta: ["인천항 VTS"] },
];

export const previewCopilotAnswer =
  "3부두 B2 하역 지연으로 16:30 접안이 예상됩니다. 현재 13.6 kn을 유지하면 항만 앞에서 27분 묘박 대기가 생기므로, 10.2 kn으로 감속하면 연료 8.0 t(CO₂ 24.9 t)를 절감할 수 있습니다.";

// ── 신뢰도 검사 XAI (발표 자료 36번 장표 시나리오) ─────────────

const SPIKE_STEP = 28;

export const previewXai: VesselXaiResponse = {
  mmsi: 440123456,
  contributions: [
    { key: "cog", label: "방향(COG) 급변", pct: 68 },
    { key: "position", label: "위치 오차", pct: 17 },
    { key: "sog", label: "속도(SOG) 변화", pct: 10 },
    { key: "profile", label: "선종 · 운항 특성", pct: 5 },
  ],
  step_timeline: Array.from({ length: 31 }, (_, step) => {
    const isSpike = step === SPIKE_STEP;
    const nll = isSpike ? 24.8 : step > SPIKE_STEP ? 9.5 : 2 + ((step * 7) % 5) * 0.6;
    return {
      step,
      minutes_ago: 30 - step,
      nll,
      error_m: isSpike ? 875 : Math.round(nll * 6),
      is_spike: isSpike,
    };
  }),
  prediction_ellipse: {
    center_lat: 37.4,
    center_lon: 126.5,
    radius_m: 60,
    actual_lat: 37.407,
    actual_lon: 126.506,
    deviation_m: 875,
    outside_95_ci: true,
  },
  attention_weights: [
    { step: 28, label: "2분 전 (급변)", weight_pct: 41.2 },
    { step: 27, label: "3분 전", weight_pct: 18.6 },
    { step: 29, label: "1분 전", weight_pct: 14.1 },
    { step: 20, label: "10분 전", weight_pct: 6.3 },
  ],
  spike_step: SPIKE_STEP,
  spike_delta: 24.8,
};

export const previewBriefing: ReliabilityBriefingResponse = {
  mmsi: 440123456,
  briefing:
    "2분 전 방향(COG) 급변 기여도 68%로 이상 점수가 급등(+24.8)했고, AI 예측 신뢰 범위(반경 60m) 밖 875m 지점에 위치해 급격한 변침 또는 AIS 위치 오류가 의심됩니다.",
  recommended_action: "vts_radio",
  recommended_action_label: "VTS 무선 확인 1순위",
  source_mode: "llm",
  model: "",
};
