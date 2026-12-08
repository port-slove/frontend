import type { ChipTone, MapMarkerStatus } from "@/shared/ui";

// 운영 현황 화면 표시용 타입. 백엔드 스펙이 정해지면 API 응답 타입에서 변환합니다.

export interface DashboardKpi {
  id: string;
  label: string;
  value: string;
  unit?: string;
  delta?: string;
  sub?: string;
  alert?: boolean;
}

export interface VesselMapPoint {
  id: string;
  status: MapMarkerStatus;
  latitude: number;
  longitude: number;
  label?: string;
  sogKn?: number;
  cogDeg?: number;
  highlighted?: boolean;
}

export interface SeaState {
  source: string[];
  rows: { label: string; value: string }[];
}

export interface DashboardAlert {
  id: string;
  href: string;
  severity: "error" | "warning";
  /** 감지 사유 (예: 연속 위치 점프 감지) */
  title: string;
  vesselName: string;
  mmsi: string;
  /** 규칙 기반 신뢰도 점수. AI 판정만 있으면 없음 */
  score?: number;
  time: string;
}

export interface ArrivalQueueItem {
  order: number;
  vesselName: string;
  imo: string;
  eta: string;
  targetEta: string;
  speed: string;
  berth: string;
  acceptance: { label: string; tone: ChipTone };
}

export interface BerthStatus {
  berth: string;
  state: string;
  /** 가용 예정 시각 (HH:MM). 비어 있으면 없음 */
  availableAt?: string;
  /** 지연 전 원래 가용 예정 시각 (HH:MM) */
  plannedAt?: string;
  progress: number;
  delayed?: boolean;
}
