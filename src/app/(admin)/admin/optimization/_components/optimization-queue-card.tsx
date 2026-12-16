"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Card, Chip, ChevronLeftIcon, ChevronRightIcon, type ChipTone } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import { ApiError } from "@/shared/api/client";
import type { DemoJitItem } from "@/shared/api/demo-jit";
import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";
import { mvpQueries, type MvpVessel } from "@/app/(admin)/admin/_api/mvp";
import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import {
  arrivalOrderQueries,
  MAX_SIMULATED_VESSELS,
  type PlannedCall,
} from "@/app/(admin)/admin/optimization/_api/arrival-order";
import { isJitEligible } from "@/app/(admin)/admin/optimization/_api/live-vessel-jit";
import { PanelHeader } from "./panel-header";
import { VSR_LIMIT_KN } from "./vsr";

const UNKNOWN_NAME = "선명 미수신";

function byDistanceToPort(a: MvpVessel, b: MvpVessel) {
  return a.distance_to_port_nm - b.distance_to_port_nm;
}

function formatTime(iso: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Seoul",
  }).format(new Date(iso));
}

function formatBerth(berthId: string) {
  return `${berthId[0]}부두 ${berthId.slice(1)}`;
}

function formatWait(hours: number) {
  if (hours <= 0) return null;
  const minutes = Math.round(hours * 60);
  return minutes < 60 ? `${minutes}분` : `${Math.floor(minutes / 60)}시간 ${minutes % 60}분`;
}

type Acceptance = "배정 완료" | "보류" | "배정 불가";

const ACCEPTANCE_TONE: Record<Acceptance, ChipTone> = {
  "배정 완료": "success",
  보류: "error",
  "배정 불가": "error",
};

interface Row {
  demoStatus?: DemoJitItem["status"];
  order: number;
  mmsi: number;
  name: string;
  /** 선석 작업 시작 시각 = 대기 없이 도착해야 하는 목표 시각 */
  eta: string | null;
  targetEta: string | null;
  berth: string | null;
  wait: string | null;
  speedKn: number;
  /** null = 선석 배정 시뮬레이션 대상이 아직 아님(대기열 상위 몇 척만 계산) */
  acceptance: Acceptance | null;
  /** JIT 권고 계산 대상(항해 중 + 최근 관측 + 3kn 이상)인지. 대상이어도 실제 계산은
   *  허용 속도 범위를 벗어나면(infeasible) 실패할 수 있어 "가능"이 아니라 "대상"으로 표시합니다. */
  jitEligible: boolean;
}

const PAGE_SIZE = 10;
/** 현재 페이지를 중심으로 보여줄 페이지 번호 버튼 개수 */
const PAGE_WINDOW_SIZE = 5;

function pageWindow(current: number, total: number) {
  if (total <= PAGE_WINDOW_SIZE) return Array.from({ length: total }, (_, i) => i + 1);
  const half = Math.floor(PAGE_WINDOW_SIZE / 2);
  let start = Math.max(1, current - half);
  const end = Math.min(total, start + PAGE_WINDOW_SIZE - 1);
  start = Math.max(1, end - PAGE_WINDOW_SIZE + 1);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

const COLUMNS = [
  { key: "order", label: "순서", className: "w-10" },
  { key: "vessel", label: "선박", className: "" },
  { key: "eta", label: "ETA", className: "w-14" },
  { key: "target", label: "Target ETA", className: "w-20" },
  { key: "speed", label: "현재 속도/선석", className: "w-40" },
  { key: "vsr", label: "VSR", className: "w-20" },
  { key: "jit", label: "JIT", className: "w-16" },
  { key: "acceptance", label: "수용 상태", className: "w-20" },
] as const;

export interface OptimizationQueueCardProps {
  demoItems: DemoJitItem[];
  demoSelected: boolean;
  selectedMmsi: number | null;
  onSelectMmsi: (mmsi: number, isDemo: boolean) => void;
}

export function OptimizationQueueCard({
  demoItems,
  demoSelected,
  selectedMmsi,
  onSelectMmsi,
}: OptimizationQueueCardProps) {
  const vesselsQuery = useQuery(mvpQueries.vessels());
  // 선명은 보조 정보라 실패해도 목록은 MMSI 로 보여 줍니다.
  const { data: ais } = useQuery(aisQueries.positions());
  const names = useMemo(() => (ais ? toShipNameMap(ais) : new Map<number, string>()), [ais]);
  const [page, setPage] = useState(1);

  const sortedVessels = useMemo(
    () => (vesselsQuery.data ? [...vesselsQuery.data.vessels].sort(byDistanceToPort) : []),
    [vesselsQuery.data],
  );
  // 선석 후보가 3곳뿐이라 실제 배정 시뮬레이션은 대기열 상위 몇 척만 백엔드에 보냅니다.
  const simulatedVessels = sortedVessels.slice(0, MAX_SIMULATED_VESSELS);

  const { data, error: planError } = useQuery(arrivalOrderQueries.plan(simulatedVessels));

  const callByMmsi = useMemo(() => {
    const map = new Map<number, PlannedCall>();
    if (data) for (const call of data.calls as PlannedCall[]) map.set(Number(call.ship_id), call);
    return map;
  }, [data]);

  // 대기열 전체(거리순)를 보여주되, 선석 배정이 계산된 상위 몇 척만 ETA·선석·수용 상태를 채웁니다.
  const liveRows: Row[] = sortedVessels.map((vessel, index) => {
    const call = callByMmsi.get(vessel.mmsi);
    return {
      order: index + 1,
      mmsi: vessel.mmsi,
      name: names.get(vessel.mmsi) ?? UNKNOWN_NAME,
      eta: call ? formatTime(call.eta) : null,
      targetEta: call ? formatTime(call.starts_at) : null,
      berth: call ? formatBerth(call.berth_id) : null,
      wait: call ? formatWait(call.wait_hours) : null,
      speedKn: vessel.sog_kn,
      acceptance: call
        ? data!.incompatible_ship_ids.includes(call.ship_id)
          ? "배정 불가"
          : "배정 완료"
        : null,
      jitEligible: isJitEligible(vessel),
    };
  });
  const demoRows: Row[] = demoItems.map((item, index) => ({
    order: index + 1,
    mmsi: item.mmsi,
    name: item.vessel_name,
    speedKn: item.sog_kn,
    eta: formatTime(item.jit.eta),
    targetEta: formatTime(item.jit.target_eta),
    berth: null,
    wait: null,
    acceptance: null,
    jitEligible: true,
    demoStatus: item.status,
  }));
  const rows = [...demoRows, ...liveRows];

  const assignedCount = rows.filter((row) => row.acceptance !== null).length;
  const pending = vesselsQuery.isPending;
  const queryError = vesselsQuery.error;

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <Card variant="flat" className="gap-2">
      <PanelHeader
        title="입항 순서"
        meta={`실제 ${liveRows.length}척 · 선석 배정 ${assignedCount}척 · 모의 ${demoRows.length}척`}
        aside={
          <p className="text-caption-md whitespace-nowrap text-tertiary">
            VSR 기준 {VSR_LIMIT_KN} kn
          </p>
        }
      />

      {pending && <p className="py-2 text-body-sm text-secondary">선박 조회 중...</p>}
      {queryError && (
        <p className="py-2 text-body-sm text-error">
          {queryError instanceof ApiError ? queryError.message : "입항 순서를 불러오지 못했습니다"}
        </p>
      )}
      {!pending && !queryError && rows.length === 0 && (
        <CardMessage message="표시할 선박이 없어요" onRetry={() => vesselsQuery.refetch()} />
      )}

      {rows.length > 0 && (
        <>
          {planError && (
            <p className="text-caption-md text-warning">
              실제 선박의 선석 배정 시뮬레이션을 계산하지 못했어요.
            </p>
          )}
          <table className="w-full table-fixed">
            <thead>
              <tr>
                {COLUMNS.map((column, index) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={cn(
                      "h-10 bg-page text-left text-label-sm whitespace-nowrap text-secondary first:rounded-l-md last:rounded-r-md",
                      column.className,
                      index === 0 && "box-content pl-2",
                      index === COLUMNS.length - 1 && "box-content pr-2",
                    )}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row) => {
                const vsrApplicable = row.acceptance !== "보류";
                const vsrOk = row.speedKn <= VSR_LIMIT_KN;
                return (
                  <tr
                    key={`${row.demoStatus ? "demo" : "live"}-${row.mmsi}`}
                    onClick={() => onSelectMmsi(row.mmsi, !!row.demoStatus)}
                    className={cn(
                      "cursor-pointer border-b border-default hover:bg-page",
                      row.mmsi === selectedMmsi &&
                        demoSelected === !!row.demoStatus &&
                        "bg-brand-subtle hover:bg-brand-subtle",
                    )}
                  >
                    <td className="h-14 pl-2 text-body-sm text-tertiary">
                      {row.demoStatus ? `모의 ${row.order}` : row.order}
                    </td>
                    <td className="h-14 pr-2">
                      <div className="flex min-w-0 flex-col gap-0.5 whitespace-nowrap">
                        <p className="truncate text-label-md text-primary">{row.name}</p>
                        <p className="text-caption-md text-tertiary">MMSI {row.mmsi}</p>
                      </div>
                    </td>
                    <td className="h-14 text-body-sm whitespace-nowrap text-secondary">
                      {row.eta ?? "—"}
                    </td>
                    <td className="h-14 text-label-md whitespace-nowrap text-primary">
                      {row.targetEta ?? "—"}
                    </td>
                    <td className="h-14 whitespace-nowrap">
                      <div className="flex flex-col gap-0.5">
                        <p className="text-body-sm text-primary">{row.speedKn.toFixed(1)} kn</p>
                        {row.berth && (
                          <p className="text-caption-md text-tertiary">
                            {row.berth}
                            {row.wait ? `, 대기 ${row.wait}` : ""}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="h-14">
                      {vsrApplicable ? (
                        <Chip variant="status" tone={vsrOk ? "success" : "warning"}>
                          {vsrOk ? "준수" : "감속 필요"}
                        </Chip>
                      ) : (
                        <span className="text-body-sm text-tertiary">—</span>
                      )}
                    </td>
                    <td className="h-14">
                      {row.jitEligible ? (
                        <Chip
                          variant="status"
                          tone="success"
                          title={
                            row.demoStatus
                              ? "모의 JIT 계산 결과"
                              : "항해 중 + 최근 관측 + 3kn 이상 — 계산 시도 대상이며, 실제 계산은 실패할 수 있어요"
                          }
                        >
                          대상
                        </Chip>
                      ) : (
                        <span className="text-body-sm text-tertiary">—</span>
                      )}
                    </td>
                    <td className="h-14 pr-2">
                      {row.demoStatus ? (
                        <Chip
                          variant="status"
                          tone={
                            row.demoStatus === "rejected"
                              ? "error"
                              : row.demoStatus === "accepted"
                                ? "success"
                                : "warning"
                          }
                        >
                          {
                            {
                              ready: "승인 가능",
                              pending: "응답 대기",
                              accepted: "수용",
                              rejected: "거절",
                            }[row.demoStatus]
                          }
                        </Chip>
                      ) : row.acceptance ? (
                        <Chip variant="status" tone={ACCEPTANCE_TONE[row.acceptance]}>
                          {row.acceptance}
                        </Chip>
                      ) : (
                        <span className="text-body-sm text-tertiary">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1 pt-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex size-8 items-center justify-center rounded-md text-secondary hover:bg-page disabled:pointer-events-none disabled:text-disabled"
              >
                <ChevronLeftIcon />
              </button>
              {pageWindow(safePage, totalPages).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md text-label-md",
                    n === safePage ? "bg-brand text-on-brand" : "text-secondary hover:bg-page",
                  )}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="flex size-8 items-center justify-center rounded-md text-secondary hover:bg-page disabled:pointer-events-none disabled:text-disabled"
              >
                <ChevronRightIcon />
              </button>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
