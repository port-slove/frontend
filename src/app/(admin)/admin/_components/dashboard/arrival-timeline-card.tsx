"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { Card } from "@/shared/ui";
import { opsQueries } from "@/shared/api/ops";
import { cn } from "@/shared/lib/cn";
import { useNow } from "@/shared/lib/use-now";

import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";
import { mvpQueries } from "@/app/(admin)/admin/_api/mvp";
import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import { StatusDot, type StatusDotTone } from "@/app/(admin)/admin/_components/status-dot";
import type { ArrivalQueueItem, BerthStatus } from "./types";

const UNKNOWN_NAME = "선명 미수신";

const kstClock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Seoul",
});

function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function formatClock(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function timeWindow(items: ArrivalQueueItem[], berths: BerthStatus[]) {
  const times = [
    ...items.flatMap((item) => [item.eta, item.targetEta]),
    ...berths.flatMap((berth) => [berth.availableAt, berth.plannedAt]),
  ]
    .filter((time): time is string => time !== undefined && /^\d{2}:\d{2}$/.test(time))
    .map(toMinutes);
  if (times.length === 0) {
    return { start: 14 * 60, end: 19 * 60 };
  }
  // 가장 이른 시각 앞에 1시간 여유를 둡니다.
  const start = Math.floor((Math.min(...times) - 60) / 60) * 60;
  const end = Math.max(start + 60, Math.ceil(Math.max(...times) / 60) * 60);
  return { start, end };
}

function berthTone(berth: BerthStatus): StatusDotTone {
  if (berth.delayed) return "error";
  if (!berth.availableAt) return "muted";
  return "default";
}

const ACCEPTANCE_TONE: Record<ArrivalQueueItem["acceptance"]["tone"], StatusDotTone> = {
  neutral: "muted",
  brand: "default",
  success: "success",
  warning: "warning",
  error: "error",
  dark: "default",
};

const pierOf = (berth: string) => berth.split(" ")[0];

export function ArrivalTimelineCard() {
  const vesselsQuery = useQuery(mvpQueries.vessels());
  const timelineQuery = useQuery(opsQueries.berthTimeline());
  // 선명은 보조 정보라 실패해도 목록은 MMSI 로 보여 줍니다.
  const { data: ais } = useQuery(aisQueries.positions());
  const names = useMemo(() => (ais ? toShipNameMap(ais) : new Map<number, string>()), [ais]);

  const berths: BerthStatus[] = useMemo(
    () =>
      (timelineQuery.data?.berths ?? []).map((entry) => ({
        berth: entry.berth,
        state: entry.state,
        availableAt: entry.available_at ?? undefined,
        plannedAt: entry.planned_at ?? undefined,
        progress: entry.progress,
        delayed: entry.delayed,
      })),
    [timelineQuery.data],
  );

  const items: ArrivalQueueItem[] = useMemo(
    () =>
      (timelineQuery.data?.berths ?? []).flatMap((entry) => {
        if (!entry.vessel) return [];
        const numericMmsi = Number(entry.vessel.mmsi);
        const liveName = Number.isFinite(numericMmsi) ? names.get(numericMmsi) : undefined;
        return [
          {
            order: entry.vessel.order,
            vesselName: liveName ?? entry.vessel.vessel_name ?? UNKNOWN_NAME,
            imo: `MMSI ${entry.vessel.mmsi}`,
            eta: entry.vessel.eta,
            targetEta: entry.vessel.target_eta,
            speed: entry.vessel.speed,
            berth: entry.berth,
            acceptance: entry.vessel.acceptance,
          },
        ];
      }),
    [timelineQuery.data, names],
  );
  const total = vesselsQuery.data?.vessels.length ?? items.length;
  const nowMs = useNow();

  return (
    <ArrivalTimelineView
      items={items}
      berths={berths}
      nowMs={nowMs}
      status={
        <>
          {vesselsQuery.isPending && <span>불러오는 중</span>}
          {vesselsQuery.isError && <span className="text-error">갱신 실패</span>}
          {!vesselsQuery.isPending && !vesselsQuery.isError && (
            <span>
              {total}척 중 {items.length}척
            </span>
          )}
        </>
      }
      error={
        vesselsQuery.isError ? (
          <CardMessage
            message="데이터를 불러오지 못했어요"
            onRetry={() => vesselsQuery.refetch()}
          />
        ) : null
      }
    />
  );
}

export interface ArrivalTimelineViewProps {
  items: ArrivalQueueItem[];
  berths: BerthStatus[];
  /** 지금 시각(ms). null 이면 지금 표시선을 그리지 않습니다. */
  nowMs: number | null;
  /** 제목 옆 "선석 현황과 함께" 뒤에 붙는 상태 문구 */
  status?: ReactNode;
  /** 있으면 타임라인 대신 보여 줍니다. */
  error?: ReactNode;
}

/** 데이터를 받아 그리기만 하는 입항 순서 타임라인 (랜딩 화면 예시에서도 씁니다) */
export function ArrivalTimelineView({
  items,
  berths,
  nowMs,
  status,
  error,
}: ArrivalTimelineViewProps) {
  const { start, end } = timeWindow(items, berths);
  const span = end - start;
  const pct = (time: string) =>
    Math.min(100, Math.max(0, ((toMinutes(time) - start) / span) * 100));
  const hours = Array.from({ length: span / 60 + 1 }, (_, i) => start + i * 60);

  const nowMinutes = nowMs === null ? null : toMinutes(kstClock.format(new Date(nowMs)));
  const nowVisible = nowMinutes !== null && nowMinutes >= start && nowMinutes <= end;

  return (
    <Card variant="flat" className="min-w-0 flex-1 gap-4">
      <div className="flex items-center gap-2">
        <h2 className="text-h4 whitespace-nowrap text-primary">입항 순서</h2>
        <p className="flex gap-2 text-body-sm whitespace-nowrap text-tertiary">
          <span>선석 현황과 함께</span>
          {status}
        </p>
        <span className="flex-1" />
        <Link
          href="/admin/optimization"
          className="text-label-md whitespace-nowrap text-brand hover:text-brand-pressed"
        >
          입항 최적화
        </Link>
        <Link
          href="/admin/berths"
          className="text-label-md whitespace-nowrap text-brand hover:text-brand-pressed"
        >
          선석 스케줄
        </Link>
      </div>

      {error}

      {!error && (
        <>
          <div className="relative">
            {/* 시간 축 */}
            <div className="flex h-7 border-b border-default">
              <div className="mr-4 w-48 shrink-0" />
              <div className="relative mr-4 flex-1">
                {hours.map((minutes, i) => (
                  <span
                    key={minutes}
                    className={cn(
                      "absolute top-1 text-caption-sm whitespace-nowrap text-tertiary",
                      i === 0 && "translate-x-0",
                      i > 0 && i < hours.length - 1 && "-translate-x-1/2",
                      i === hours.length - 1 && "-translate-x-full",
                    )}
                    style={{ left: `${((minutes - start) / span) * 100}%` }}
                  >
                    {formatClock(minutes)}
                  </span>
                ))}
              </div>
            </div>

            {/* 세로 눈금 · 지금 */}
            <div className="pointer-events-none absolute top-7 right-4 bottom-0 left-52">
              {hours.map((minutes) => (
                <span
                  key={minutes}
                  className="absolute inset-y-0 w-px bg-gray-100"
                  style={{ left: `${((minutes - start) / span) * 100}%` }}
                />
              ))}
              {nowVisible && (
                <div
                  className="absolute inset-y-0 z-10 w-px bg-brand"
                  style={{ left: `${((nowMinutes - start) / span) * 100}%` }}
                >
                  <span className="absolute top-0.5 left-1 text-caption-sm whitespace-nowrap text-brand">
                    지금 {formatClock(nowMinutes)}
                  </span>
                </div>
              )}
            </div>

            {berths.map((berth, index) => {
              const next = berths[index + 1];
              const arrivals = items.filter((item) => item.berth === berth.berth);
              return (
                <div
                  key={berth.berth}
                  className={cn(
                    "flex h-21",
                    next && "border-b",
                    next && pierOf(next.berth) !== pierOf(berth.berth)
                      ? "border-gray-300"
                      : "border-default",
                  )}
                >
                  <div className="mr-4 flex w-48 shrink-0 flex-col gap-1 pt-5">
                    <div className="flex items-center gap-2">
                      <p className="text-label-md whitespace-nowrap text-primary">{berth.berth}</p>
                      <StatusDot tone={berthTone(berth)}>{berth.state}</StatusDot>
                    </div>
                    <p className="flex gap-2 text-caption-md whitespace-nowrap text-tertiary">
                      {berth.availableAt ? (
                        <>
                          <span>~{berth.availableAt}</span>
                          <span>{berth.progress}%</span>
                        </>
                      ) : (
                        <span>가용</span>
                      )}
                    </p>
                  </div>

                  <div className="relative mr-4 flex-1">
                    {berth.availableAt && (
                      <span
                        className="absolute top-13 left-0 h-2 rounded-xs bg-gray-200"
                        style={{ width: `${pct(berth.plannedAt ?? berth.availableAt)}%` }}
                      />
                    )}
                    {berth.plannedAt && berth.availableAt && (
                      <span
                        className="absolute top-13 h-2 rounded-xs bg-error"
                        style={{
                          left: `${pct(berth.plannedAt)}%`,
                          width: `${pct(berth.availableAt) - pct(berth.plannedAt)}%`,
                        }}
                      />
                    )}
                    {arrivals.map((item) => (
                      <ArrivalMarker key={item.imo} item={item} pct={pct} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-4.5 gap-y-2 border-t border-default pt-3">
            <LegendEntry label="하역 중 (가용까지)">
              <span className="h-1.5 w-4 rounded-full bg-gray-200" />
            </LegendEntry>
            <LegendEntry label="지연 예측">
              <span className="h-1.5 w-4 rounded-full bg-error" />
            </LegendEntry>
            <LegendEntry label="ETA (현재 속도)">
              <span className="size-2.5 rounded-full border-2 border-gray-900 bg-surface" />
            </LegendEntry>
            <LegendEntry label="Target ETA (권고)">
              <span className="size-2.5 rounded-full bg-gray-900" />
            </LegendEntry>
            <LegendEntry label="보류">
              <span className="size-2.5 rounded-full border-2 border-dashed border-error" />
            </LegendEntry>
          </div>
        </>
      )}
    </Card>
  );
}

function ArrivalMarker({ item, pct }: { item: ArrivalQueueItem; pct: (time: string) => number }) {
  const held = item.acceptance.tone === "error";
  const eta = pct(item.eta);
  const target = pct(item.targetEta);
  // 오른쪽 끝에 가까우면 라벨을 Target ETA 기준 오른쪽 정렬로 붙입니다.
  const alignRight = eta > 62;
  const labelStyle: CSSProperties = alignRight
    ? { right: `${100 - target}%` }
    : { left: `${eta}%` };

  return (
    <>
      <div
        className={cn(
          "absolute top-2 flex flex-col gap-0.5",
          alignRight ? "-mr-1.5 items-end" : "-ml-1 items-start",
        )}
        style={labelStyle}
      >
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="text-caption-md text-tertiary">{item.order}</span>
          <span className="text-label-md text-primary">{item.vesselName}</span>
          <StatusDot tone={ACCEPTANCE_TONE[item.acceptance.tone]}>
            {item.acceptance.label}
          </StatusDot>
        </div>
        <div className="flex gap-2.5 text-caption-sm whitespace-nowrap">
          <span className="text-tertiary">{item.imo}</span>
          <span className="text-secondary">{item.speed}</span>
        </div>
      </div>

      <span
        className={cn("absolute top-14 h-0.5 -translate-y-1/2", held ? "bg-error" : "bg-gray-900")}
        style={{ left: `${eta}%`, width: `${target - eta}%` }}
      />
      <span
        title={`ETA ${item.eta}`}
        className={cn(
          "absolute top-14 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-surface",
          held ? "border-error" : "border-gray-900",
        )}
        style={{ left: `${eta}%` }}
      />
      <span
        title={`Target ETA ${item.targetEta}`}
        className={cn(
          "absolute top-14 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full",
          held ? "border-2 border-dashed border-error bg-surface" : "bg-gray-900",
        )}
        style={{ left: `${target}%` }}
      />
      <span
        className="absolute top-16 -translate-x-1/2 text-caption-sm text-tertiary"
        style={{ left: `${eta}%` }}
      >
        {item.eta}
      </span>
      <span
        className={cn(
          "absolute top-16 -translate-x-1/2 text-caption-sm",
          held ? "text-error" : "text-primary",
        )}
        style={{ left: `${target}%` }}
      >
        {item.targetEta}
      </span>
    </>
  );
}

function LegendEntry({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      {children}
      <span className="text-caption-md whitespace-nowrap text-secondary">{label}</span>
    </div>
  );
}
