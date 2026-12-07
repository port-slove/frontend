import type {
  CaptainUser,
  ReceiveHistoryItem,
  Recommendation,
  ResponseResult,
} from "./_components/types";

// TODO: 백엔드 API 연동
// 선박용 권고 수신·응답 API 가 아직 없어 Figma(선박 · 도착 권고 수신 / 응답 완료) 샘플 데이터를
// 퍼블리싱용으로 둡니다. API 가 생기면 TanStack Query(queryOptions) 로 교체하고 이 파일을 지웁니다.

export const captainUserFixture: CaptainUser = {
  vesselName: "HANBIT PIONEER",
  role: "선교 · 당직 항해사",
};

export const recommendationFixture: Recommendation = {
  sender: { org: "부산항 관제", operator: "REVLIS" },
  receivedAt: "14:27",
  now: "14:29",
  deadline: { at: "14:37", remaining: "8분 남음" },
  currentSpeedKn: "13.6",
  recommendedSpeedKn: "11.6",
  summary:
    "3부두 B2 하역이 30분 늦어졌습니다. 지금 속도로 오면 16:05에 도착해 25분 묘박 대기가 생기고, 11.6 kn로 낮추면 16:30에 바로 접안할 수 있습니다.",
  compare: [
    {
      label: "도착 시각",
      current: "16:05",
      recommended: "16:30",
      diff: "+25분",
      diffTone: "warning",
    },
    { label: "묘박 대기", current: "25분", recommended: "0분", diff: "-25분", diffTone: "success" },
    {
      label: "연료 소비",
      current: "18.4 t",
      recommended: "14.9 t",
      diff: "-3.5 t",
      diffTone: "success",
    },
    {
      label: "CO₂ 배출",
      current: "57.3 t",
      recommended: "46.4 t",
      diff: "-10.9 t",
      diffTone: "success",
    },
  ],
  weather: ["NE 76° 5.0 m/s", "파고 0.75 m", "조류 0.3 m/s"],
  facts: [
    { label: "권고 속도", value: "11.6 kn" },
    { label: "Target ETA", value: "16:30" },
    { label: "배정 선석", value: "3부두 B2" },
    { label: "저속해역 (VSR 12 kn)", value: "", status: { label: "준수", tone: "success" } },
  ],
};

export const receiveHistoryFixture: readonly ReceiveHistoryItem[] = [
  { time: "14:18", title: "권고 생성", meta: ["JIT 엔진", "12.4 → 11.6 kn"] },
  { time: "14:20", title: "관제사 승인", meta: ["REVLIS"] },
  { time: "14:27", title: "선박 수신", meta: ["이 화면"] },
  { time: "14:37", title: "응답 기한", meta: ["응답이 없으면 VHF로 재안내합니다"], pending: true },
];

export const responseResultFixture: ResponseResult = {
  sentAt: "14:31",
  now: "14:33",
  title: "권고를 수용했습니다 · 11.6 kn",
  description:
    "관제가 확인하면 16:30 3부두 B2 접안이 확정됩니다. 확정 전까지는 응답을 바꿀 수 있어요.",
  steps: [
    { label: ["응답 전송"], meta: ["14:31"], state: "done" },
    { label: ["관제 확인"], meta: ["14:32", "REVLIS"], state: "done" },
    { label: ["접안 확정"], meta: ["확정 대기 중"], state: "current" },
    { label: ["도선", "접안"], meta: ["16:30 예정"], state: "upcoming" },
  ],
  confirmedInfo: [
    { label: "운항 속도", values: ["13.6 → 11.6 kn"] },
    { label: "Target ETA", values: ["11.07 16:30"] },
    { label: "배정 선석", values: ["3부두 B2"] },
    { label: "도선사 승선", values: ["16:05", "신항 도선점"] },
    { label: "예상 절감", values: ["연료 3.5 t", "CO₂ 10.9 t"], tone: "success" },
    { label: "다음 권고 확인", values: ["15:30 (기상 재보정)"] },
  ],
  messages: [
    {
      from: "control",
      sender: ["부산항 관제", "REVLIS"],
      time: "14:27",
      text: "3부두 B2 하역 지연으로 11.6 kn 감속을 권고합니다.",
    },
    {
      from: "vessel",
      sender: ["HANBIT PIONEER"],
      time: "14:31",
      text: "권고 수용합니다. 11.6 kn로 감속합니다.",
    },
    {
      from: "control",
      sender: ["부산항 관제", "REVLIS"],
      time: "14:32",
      text: "확인했습니다. 15:30에 기상 재보정 후 최종 확정 안내드리겠습니다.",
    },
  ],
};
