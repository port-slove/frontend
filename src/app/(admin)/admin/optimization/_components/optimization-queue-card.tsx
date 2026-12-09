"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { Card, Chip, type ChipTone } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import { ApiError } from "@/shared/api/client";
import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";
import { mvpQueries, type MvpVessel } from "@/app/(admin)/admin/_api/mvp";
import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import {
  arrivalOrderQueries,
  MAX_SIMULATED_VESSELS,
  type PlannedCall,
} from "../_api/arrival-order";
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
  order: number;
  mmsi: number;
  name: string;
  eta: string;
  etaIso: string;
  /** 선석 작업 시작 시각 = 대기 없이 도착해야 하는 목표 시각 */
  targetEta: string | null;
  berth: string | null;
  wait: string | null;
  /** 선박 목록에서 찾지 못하면 null (속도·VSR 표시 안 함) */
  speedKn: number | null;
  acceptance: Acceptance;
}

const COLUMNS = [
  { key: "order", label: "순서", className: "w-10" },
  { key: "vessel", label: "선박", className: "" },
  { key: "eta", label: "ETA", className: "w-14" },
  { key: "target", label: "Target ETA", className: "w-20" },
  { key: "speed", label: "현재 속도/선석", className: "w-40" },
  { key: "vsr", label: "VSR", className: "w-20" },
  { key: "acceptance", label: "수용 상태", className: "w-20" },
] as const;

export interface OptimizationQueueCardProps {
  selectedMmsi: number | null;
  onSelectMmsi: (mmsi: number) => void;
}

export function OptimizationQueueCard({ selectedMmsi, onSelectMmsi }: OptimizationQueueCardProps) {
  const vesselsQuery = useQuery(mvpQueries.vessels());
  // 선명은 보조 정보라 실패해도 목록은 MMSI 로 보여 줍니다.
  const { data: ais } = useQuery(aisQueries.positions());
  const names = useMemo(() => (ais ? toShipNameMap(ais) : new Map<number, string>()), [ais]);

  const sortedVessels = useMemo(
    () => (vesselsQuery.data ? [...vesselsQuery.data.vessels].sort(byDistanceToPort) : []),
    [vesselsQuery.data],
  );
  const simulatedVessels = sortedVessels.slice(0, MAX_SIMULATED_VESSELS);
  const heldVessel = sortedVessels[MAX_SIMULATED_VESSELS];
  const vesselByMmsi = new Map(sortedVessels.map((v) => [v.mmsi, v]));

  const { data, isPending, error } = useQuery(arrivalOrderQueries.plan(simulatedVessels));

  const rows: Row[] = [];
  if (data) {
    for (const call of data.calls as PlannedCall[]) {
      const mmsi = Number(call.ship_id);
      rows.push({
        order: 0,
        mmsi,
        name: names.get(mmsi) ?? UNKNOWN_NAME,
        eta: formatTime(call.eta),
        etaIso: call.eta,
        targetEta: formatTime(call.starts_at),
        berth: formatBerth(call.berth_id),
        wait: formatWait(call.wait_hours),
        speedKn: vesselByMmsi.get(mmsi)?.sog_kn ?? null,
        acceptance: data.incompatible_ship_ids.includes(call.ship_id) ? "배정 불가" : "배정 완료",
      });
    }
    if (heldVessel) {
      const heldEta = new Date(new Date(data.computed_at).getTime() + 125 * 60_000).toISOString();
      rows.push({
        order: 0,
        mmsi: heldVessel.mmsi,
        name: names.get(heldVessel.mmsi) ?? UNKNOWN_NAME,
        eta: formatTime(heldEta),
        etaIso: heldEta,
        targetEta: null,
        berth: null,
        wait: null,
        speedKn: heldVessel.sog_kn,
        acceptance: "보류",
      });
    }
    rows.sort((a, b) => Date.parse(a.etaIso) - Date.parse(b.etaIso));
    rows.forEach((row, i) => {
      row.order = i + 1;
    });
  }

  const pending = vesselsQuery.isPending || (simulatedVessels.length > 0 && isPending);
  const queryError = vesselsQuery.error ?? error;

  return (
    <Card variant="flat" className="gap-2">
      <PanelHeader
        title="입항 순서"
        meta={
          data && vesselsQuery.data ? `${sortedVessels.length}척 중 ${rows.length}척` : undefined
        }
        aside={
          <p className="text-caption-md whitespace-nowrap text-tertiary">
            VSR 기준 {VSR_LIMIT_KN} kn
          </p>
        }
      />

      {pending && <p className="py-2 text-body-sm text-secondary">배정 계산 중...</p>}
      {queryError && (
        <p className="py-2 text-body-sm text-error">
          {queryError instanceof ApiError ? queryError.message : "입항 순서를 불러오지 못했습니다"}
        </p>
      )}
      {!pending && !queryError && rows.length === 0 && (
        <CardMessage message="표시할 선박이 없어요" onRetry={() => vesselsQuery.refetch()} />
      )}

      {rows.length > 0 && (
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
            {rows.map((row) => {
              const vsrOk = row.speedKn !== null && row.speedKn <= VSR_LIMIT_KN;
              return (
                <tr
                  key={row.mmsi}
                  onClick={() => onSelectMmsi(row.mmsi)}
                  className={cn(
                    "cursor-pointer border-b border-default hover:bg-page",
                    row.mmsi === selectedMmsi && "bg-brand-subtle hover:bg-brand-subtle",
                  )}
                >
                  <td className="h-14 pl-2 text-body-sm text-tertiary">{row.order}</td>
                  <td className="h-14 pr-2">
                    <div className="flex min-w-0 flex-col gap-0.5 whitespace-nowrap">
                      <p className="truncate text-label-md text-primary">{row.name}</p>
                      <p className="text-caption-md text-tertiary">MMSI {row.mmsi}</p>
                    </div>
                  </td>
                  <td className="h-14 text-body-sm whitespace-nowrap text-secondary">{row.eta}</td>
                  <td className="h-14 text-label-md whitespace-nowrap text-primary">
                    {row.targetEta ?? "—"}
                  </td>
                  <td className="h-14 whitespace-nowrap">
                    <div className="flex flex-col gap-0.5">
                      <p className="text-body-sm text-primary">
                        {row.speedKn === null ? "—" : `${row.speedKn.toFixed(1)} kn`}
                      </p>
                      {row.berth && (
                        <p className="text-caption-md text-tertiary">
                          {row.berth}
                          {row.wait ? `, 대기 ${row.wait}` : ""}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="h-14">
                    {row.acceptance === "보류" || row.speedKn === null ? (
                      <span className="text-body-sm text-tertiary">—</span>
                    ) : (
                      <Chip variant="status" tone={vsrOk ? "success" : "warning"}>
                        {vsrOk ? "준수" : "감속 필요"}
                      </Chip>
                    )}
                  </td>
                  <td className="h-14 pr-2">
                    <Chip variant="status" tone={ACCEPTANCE_TONE[row.acceptance]}>
                      {row.acceptance}
                    </Chip>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Card>
  );
}
