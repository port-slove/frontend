"use client";

import { ADMIN_NAV_ITEMS } from "@/app/(admin)/admin/_components/admin-sidebar";
import { AlertsCard } from "@/app/(admin)/admin/_components/dashboard/alerts-card";
import { ArrivalTimelineView } from "@/app/(admin)/admin/_components/dashboard/arrival-timeline-card";
import { KpiRow } from "@/app/(admin)/admin/_components/dashboard/kpi-row";
import { SeaStatePanel } from "@/app/(admin)/admin/_components/dashboard/sea-state-card";
import { VesselMapCard } from "@/app/(admin)/admin/_components/dashboard/vessel-map-card";
import {
  BellIcon,
  Button,
  PageTitle,
  Sidebar,
  SidebarLabel,
  sidebarNavItemClassName,
} from "@/shared/ui";

import {
  PREVIEW_NOW_MS,
  previewAlerts,
  previewArrivals,
  previewBerths,
  previewKpis,
  previewMapPoints,
  previewSeaState,
} from "./landing-preview-fixtures";

/*
 * 항만관리자 운영 현황(/admin) 화면 예시.
 * 레이아웃과 카드는 실제 화면 컴포넌트를 그대로 쓰고, 데이터만 고정 예시 값을 넘깁니다.
 */

const noop = () => {};

export function AdminPreview() {
  return (
    <div className="flex h-full bg-page">
      <Sidebar
        items={ADMIN_NAV_ITEMS}
        activeHref="/admin"
        onCollapsedChange={noop}
        userName="항만관리자"
        className="h-full"
        footer={
          <button type="button" className={sidebarNavItemClassName(false)}>
            <span className="relative flex">
              <BellIcon />
              <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full border border-white bg-error" />
            </span>
            <SidebarLabel>알림</SidebarLabel>
          </button>
        }
      />

      {/* src/app/(admin)/admin/layout.tsx 의 main 과 같은 여백 */}
      <main className="flex min-w-0 flex-1 flex-col gap-7 px-10 pt-8 pb-10">
        <div className="flex items-start justify-between gap-4">
          <PageTitle title="항만 운항 현황" subtitle={["마지막 갱신 14:35", "5분마다 자동 갱신"]} />
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              오늘
            </Button>
            <Button variant="outline" size="sm">
              내보내기
            </Button>
          </div>
        </div>

        <KpiRow items={previewKpis} />

        <AlertsCard
          alerts={previewAlerts}
          total={previewAlerts.length}
          breakdown={["신뢰도 2", "AI 판정 1"]}
        />

        <div className="flex items-stretch gap-5">
          <ArrivalTimelineView
            items={previewArrivals}
            berths={previewBerths}
            nowMs={PREVIEW_NOW_MS}
            status={<span>18척 중 {previewArrivals.length}척</span>}
          />
          <VesselMapCard
            points={previewMapPoints}
            total={previewMapPoints.length}
            controlHref="/admin/map"
            footer={<SeaStatePanel seaState={previewSeaState} />}
          />
        </div>
      </main>
    </div>
  );
}
