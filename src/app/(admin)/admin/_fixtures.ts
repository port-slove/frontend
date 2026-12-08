import type { BerthStatus } from "./_components/dashboard/types";

// 퍼블리싱용 Figma 샘플 데이터입니다. 백엔드 API 연동 시 TanStack Query 로 교체합니다.

export const adminUserFixture = {
  name: "REVLIS",
};

export const dashboardFixture = {
  berths: [
    { berth: "3부두 B1", state: "하역 중", availableAt: "15:30", progress: 82 },
    {
      berth: "3부두 B2",
      state: "지연 예측",
      plannedAt: "16:00",
      availableAt: "16:30",
      progress: 64,
      delayed: true,
    },
    { berth: "3부두 B3", state: "하역 중", availableAt: "18:40", progress: 45 },
    { berth: "4부두 A1", state: "하역 중", availableAt: "18:30", progress: 70 },
    { berth: "4부두 A2", state: "하역 중", availableAt: "17:20", progress: 91 },
    { berth: "4부두 A3", state: "비어 있음", progress: 0 },
  ] satisfies BerthStatus[],
};
