"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { Button, PageTitle } from "@/shared/ui";
import { downloadCsv } from "@/shared/lib/csv";
import { useNow } from "@/shared/lib/use-now";

import { aiAnalysisQueries, isAiAlert } from "@/app/(admin)/admin/_api/ai-analysis";
import { marineQueries } from "@/app/(admin)/admin/_api/marine";
import { mvpQueries } from "@/app/(admin)/admin/_api/mvp";
import { formatKstTime } from "@/app/(admin)/admin/_lib/format";
import { resolvingRecord, useReviewActions } from "@/app/(admin)/admin/_lib/review-actions";
import { useReviewItems } from "@/app/(admin)/admin/_lib/use-review-items";
import { AlertsCard } from "./alerts-card";
import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import { PORT_MAP } from "@/app/(admin)/admin/_components/port-map";
import { KpiRow } from "./kpi-row";
import { toDashboardAlert, toDashboardKpis, toMapPoints, toSeaState } from "./mappers";
import { SeaStatePanel } from "./sea-state-card";
import type { DashboardKpi } from "./types";
import { VesselMapCard } from "./vessel-map-card";

const LOAD_ERROR = "데이터를 불러오지 못했어요";

export function DashboardTitle() {
  const { data, isError } = useQuery(mvpQueries.kpis());
  let updatedAt = "불러오는 중";
  if (data) updatedAt = `마지막 갱신 ${formatKstTime(data.evaluated_at_utc)}`;
  else if (isError) updatedAt = "갱신 실패";
  return <PageTitle title="항만 운항 현황" subtitle={[updatedAt, "5분마다 자동 갱신"]} />;
}

export function DashboardExportButton() {
  const { data } = useQuery(mvpQueries.kpis());
  const { data: ai } = useQuery(aiAnalysisQueries.latest());
  const aiAlertCount = ai ? ai.analyses.filter(isAiAlert).length : null;

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={!data}
      onClick={() => {
        if (!data) return;
        downloadCsv(
          `dashboard-${data.evaluated_at_utc.slice(0, 10)}.csv`,
          ["항목", "값", "비고"],
          toDashboardKpis(data, aiAlertCount).map((kpi) => [
            kpi.label,
            `${kpi.value}${kpi.unit ?? ""}`,
            kpi.sub,
          ]),
        );
      }}
    >
      내보내기
    </Button>
  );
}

const KPI_PLACEHOLDER: DashboardKpi[] = ["접근 선박", "묘박 대기", "권고 수용률", "절감 연료"].map(
  (label) => ({ id: label, label, value: "—" }),
);

// 확인 필요 건수는 아래 확인 필요 카드 헤더에 표시합니다. (CSV 내보내기에는 포함)
const SUMMARY_EXCLUDED = new Set(["attention"]);

export function KpiSection() {
  const { data } = useQuery(mvpQueries.kpis());
  const { data: ai } = useQuery(aiAnalysisQueries.latest());
  const aiAlertCount = ai ? ai.analyses.filter(isAiAlert).length : null;
  const items = data
    ? toDashboardKpis(data, aiAlertCount).filter((kpi) => !SUMMARY_EXCLUDED.has(kpi.id))
    : KPI_PLACEHOLDER;
  return <KpiRow items={items} />;
}

export function VesselMapSection() {
  const { data, isPending, refetch } = useQuery(mvpQueries.vessels());
  const highlightId = useSearchParams().get("vessel");
  const points = (data ? toMapPoints(data.vessels, PORT_MAP.bounds) : []).map((point) => ({
    ...point,
    highlighted: point.id === highlightId,
  }));
  const highlightMissing =
    highlightId !== null && data !== undefined && !points.some((point) => point.highlighted);

  let overlay = null;
  if (isPending) overlay = <CardMessage message="선박 위치를 불러오는 중" />;
  else if (!data) overlay = <CardMessage message={LOAD_ERROR} onRetry={() => refetch()} />;
  else if (data.data_status === "no_observations")
    overlay = <CardMessage message="수신된 AIS 관측이 없어요" />;

  return (
    <VesselMapCard
      points={points}
      total={data?.vessels.length ?? 0}
      controlHref={highlightId ? `/admin/map?vessel=${highlightId}` : "/admin/map"}
      overlay={overlay}
      footer={<SeaStateSection />}
      notice={
        highlightMissing ? (
          <p className="text-caption-md text-warning">
            MMSI {highlightId} 선박은 지도 범위 밖이거나 위치가 없어요.
          </p>
        ) : null
      }
    />
  );
}

export function SeaStateSection() {
  const { data, isPending, refetch } = useQuery(marineQueries.observation());
  const seaState = data ? toSeaState(data) : null;

  let message = null;
  if (isPending) message = <CardMessage message="해상 관측을 불러오는 중" />;
  else if (!data) message = <CardMessage message={LOAD_ERROR} onRetry={() => refetch()} />;
  else if (!seaState) message = <CardMessage message="해상 관측 정보를 받을 수 없어요" />;

  return <SeaStatePanel seaState={seaState ?? undefined} message={message} />;
}

const VISIBLE_ALERTS = 3;

export function AlertsSection() {
  const { items, isPending, isError, refetch } = useReviewItems();
  const { records } = useReviewActions();
  const now = useNow();
  const pending = useMemo(
    () => items.filter((item) => !resolvingRecord(item, records)),
    [items, records],
  );

  let message = null;
  if (isPending) message = <CardMessage message="알림을 불러오는 중" />;
  else if (isError) message = <CardMessage message={LOAD_ERROR} onRetry={() => refetch()} />;
  else if (pending.length === 0) message = <CardMessage message="확인이 필요한 선박이 없어요" />;

  const reference = now === null ? undefined : new Date(now).toISOString();
  const ruleCount = pending.filter((item) => item.rule).length;
  const aiCount = pending.filter((item) => item.ai).length;
  return (
    <AlertsCard
      alerts={pending.slice(0, VISIBLE_ALERTS).map((item) => toDashboardAlert(item, reference))}
      total={pending.length}
      breakdown={pending.length > 0 ? [`신뢰도 ${ruleCount}`, `AI 판정 ${aiCount}`] : []}
      message={message}
    />
  );
}
