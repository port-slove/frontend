// 선박(선장) 화면 타입입니다.
// 선박용 권고 수신·응답 백엔드 API 가 아직 없어 화면 구조 기준으로 정의했습니다.
// API 스펙이 나오면 필드를 맞춰 다시 정의합니다.

export type Tone = "default" | "success" | "warning";

export interface CaptainUser {
  vesselName: string;
  role: string;
}

/** 현재 속도 유지 vs 권고 수용 비교 행 */
export interface RecommendationCompareRow {
  label: string;
  current: string;
  recommended: string;
  diff: string;
  diffTone: Tone;
}

export interface Recommendation {
  sender: { org: string; operator: string };
  receivedAt: string;
  now: string;
  deadline: { at: string; remaining: string };
  currentSpeedKn: string;
  recommendedSpeedKn: string;
  summary: string;
  compare: readonly RecommendationCompareRow[];
  weather: readonly string[];
  facts: readonly ResponseFact[];
}

export interface ResponseFact {
  label: string;
  value: string;
  /** 값 대신 상태 표시(점 + 텍스트)로 그릴 때 */
  status?: { label: string; tone: Exclude<Tone, "default"> };
}

export interface ReceiveHistoryItem {
  time: string;
  title: string;
  meta: readonly string[];
  /** 아직 오지 않은 단계(응답 기한 등) */
  pending?: boolean;
}

export type ResponseOptionId = "accept" | "adjust" | "reject";

export interface CaptainResponse {
  option: ResponseOptionId;
  memo: string;
}

export interface ResponseStep {
  label: readonly string[];
  meta: readonly string[];
  state: "done" | "current" | "upcoming";
}

export interface ConfirmedInfoRow {
  label: string;
  values: readonly string[];
  tone?: Tone;
}

export interface ControlMessage {
  from: "control" | "vessel";
  sender: readonly string[];
  time: string;
  text: string;
}

export interface ResponseResult {
  sentAt: string;
  now: string;
  title: string;
  description: string;
  steps: readonly ResponseStep[];
  confirmedInfo: readonly ConfirmedInfoRow[];
  messages: readonly ControlMessage[];
}
