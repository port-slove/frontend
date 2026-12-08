"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Marker } from "react-map-gl/maplibre";

import {
  Checkbox,
  ChevronLeftIcon,
  CloseIcon,
  MAP_MARKER_STATUSES,
  MapMarker,
  type MapMarkerStatus,
  buttonClassName,
} from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";
import { type MvpVessel, mvpQueries } from "@/app/(admin)/admin/_api/mvp";
import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import { toMapPoints } from "@/app/(admin)/admin/_components/dashboard/mappers";
import { PortMap } from "@/app/(admin)/admin/_components/port-map";
import { StatusDot, type StatusDotTone } from "@/app/(admin)/admin/_components/status-dot";
import { formatKstTime } from "@/app/(admin)/admin/_lib/format";
import { MAP_STATE_LABELS, REASON_LABELS, trustTone } from "@/app/(admin)/admin/_lib/reliability";
import { vesselLabel } from "@/app/(admin)/admin/_lib/review";

// API 가 내려주는 지도 상태만 레이어로 켜고 끕니다. (대기 예상은 아직 판정하지 않음)
const LAYER_STATUSES = Object.values(MAP_STATE_LABELS) as MapMarkerStatus[];

const EMPTY_NAMES = new Map<number, string>();

const STATE_TONE: Record<MvpVessel["map_state"], StatusDotTone> = {
  under_way: "default",
  stationary: "muted",
  verification_required: "error",
};

const trustBar = { success: "bg-gray-900", warning: "bg-warning", error: "bg-error" };

export function MapControl() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("vessel");

  const { data, isPending, refetch } = useQuery(mvpQueries.vessels());
  const { data: ais } = useQuery(aisQueries.positions());
  const names = useMemo(() => (ais ? toShipNameMap(ais) : EMPTY_NAMES), [ais]);
  const [hidden, setHidden] = useState<Set<MapMarkerStatus>>(() => new Set());

  const allPoints = useMemo(() => (data ? toMapPoints(data.vessels) : []), [data]);
  const points = allPoints.filter((point) => !hidden.has(point.status) || point.id === selectedId);
  const countByStatus = (status: MapMarkerStatus) =>
    allPoints.filter((point) => point.status === status).length;

  const selected = data?.vessels.find((vessel) => String(vessel.mmsi) === selectedId);
  const selectedPoint = allPoints.find((point) => point.id === selectedId);

  const select = (id: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (id === null || id === selectedId) params.delete("vessel");
    else params.set("vessel", id);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  let overlay = null;
  if (isPending) overlay = <CardMessage message="선박 위치를 불러오는 중" />;
  else if (!data)
    overlay = <CardMessage message="데이터를 불러오지 못했어요" onRetry={() => refetch()} />;
  else if (data.data_status === "no_observations")
    overlay = <CardMessage message="수신된 AIS 관측이 없어요" />;

  return (
    <div className="fixed inset-0 z-40 bg-page">
      <PortMap
        points={points}
        markerSize="md"
        selectedId={selectedId}
        onSelect={select}
        className="size-full"
      >
        {selected && selectedPoint && (
          <Marker
            longitude={selectedPoint.longitude}
            latitude={selectedPoint.latitude}
            anchor="bottom"
            offset={[0, -14]}
            style={{ pointerEvents: "none" }}
          >
            <div className="flex items-center gap-1.5 rounded-sm border border-default bg-surface px-2 py-1">
              <MapMarker status={selectedPoint.status} size="xs" />
              <span className="text-caption-md whitespace-nowrap text-primary">
                {vesselLabel(selected.mmsi, names)}
              </span>
            </div>
          </Marker>
        )}
      </PortMap>

      {overlay && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface/60">
          <div className="rounded-xl bg-surface px-8 shadow-sm">{overlay}</div>
        </div>
      )}

      <div className="absolute top-6 left-6 flex w-55 flex-col gap-3">
        <Link
          href="/admin"
          className="flex items-center gap-2 self-start rounded-xl bg-surface py-2 pr-3.5 pl-2.5 shadow-xs hover:bg-page"
        >
          <ChevronLeftIcon className="text-secondary" />
          <span className="text-h4 whitespace-nowrap text-primary">지도 관제</span>
          <span className="flex gap-2.5 text-caption-md whitespace-nowrap text-tertiary">
            <span>실시간</span>
            <span>{data?.vessels.length ?? 0}척</span>
          </span>
        </Link>

        <section className="flex flex-col gap-3 rounded-xl bg-surface p-4 shadow-xs">
          <h2 className="text-caption-md text-tertiary">레이어</h2>
          {LAYER_STATUSES.map((status) => {
            const visible = !hidden.has(status);
            const toggle = () =>
              setHidden((prev) => {
                const next = new Set(prev);
                if (visible) next.add(status);
                else next.delete(status);
                return next;
              });
            return (
              <label key={status} className="flex cursor-pointer items-center gap-2.5">
                <Checkbox
                  checked={visible}
                  onCheckedChange={toggle}
                  aria-label={`${status} 선박 표시`}
                  className="size-4 rounded-xs"
                />
                <span
                  className={cn("flex-1 text-body-sm", visible ? "text-primary" : "text-secondary")}
                >
                  {status}
                </span>
                <span className="text-caption-md text-tertiary">{countByStatus(status)}</span>
              </label>
            );
          })}
          <span className="h-px bg-gray-200" />
          <h2 className="text-caption-md text-tertiary">범례</h2>
          {MAP_MARKER_STATUSES.map((status) => (
            <div key={status} className="flex items-center gap-2">
              <MapMarker status={status} size="xs" />
              <span className="text-body-sm text-secondary">{status}</span>
            </div>
          ))}
        </section>
      </div>

      {selected && (
        <VesselPanel
          vessel={selected}
          name={vesselLabel(selected.mmsi, names)}
          onClose={() => select(null)}
        />
      )}
    </div>
  );
}

function VesselPanel({
  vessel,
  name,
  onClose,
}: {
  vessel: MvpVessel;
  name: string;
  onClose: () => void;
}) {
  const { reliability } = vessel;
  const tone = trustTone(reliability.score);
  const rows = [
    { label: "침로 (COG)", value: `${Math.round(vessel.cog_deg)}°` },
    { label: "항만까지", value: `${vessel.distance_to_port_nm.toFixed(1)} 해리` },
    {
      label: "최근 수신",
      value: formatKstTime(vessel.received_at_utc),
    },
    {
      label: "감점 사유",
      value: reliability.reasons.map((reason) => REASON_LABELS[reason.code]).join(", ") || "없음",
    },
  ];

  return (
    <aside
      aria-label={`${name} 상세`}
      className="absolute top-6 right-66 flex w-90 flex-col rounded-xl bg-surface shadow-xs max-xl:right-6"
    >
      <div className="flex flex-col gap-1 px-5 pt-5 pb-4">
        <div className="flex items-center gap-2">
          <h2 className="min-w-0 flex-1 truncate text-h3 text-primary">{name}</h2>
          <StatusDot tone={STATE_TONE[vessel.map_state]}>
            {MAP_STATE_LABELS[vessel.map_state]}
          </StatusDot>
          <button
            type="button"
            onClick={onClose}
            aria-label="선박 상세 닫기"
            className="-mr-1 flex rounded-sm p-1 text-tertiary hover:bg-page hover:text-primary [&_svg]:size-4"
          >
            <CloseIcon />
          </button>
        </div>
        <p className="flex gap-2.5 text-caption-md text-tertiary">
          {!name.startsWith("MMSI") && <span>MMSI {vessel.mmsi}</span>}
          <span>{vessel.freshness === "fresh" ? "실시간 수신" : "수신 지연"}</span>
        </p>
      </div>

      <div className="flex gap-6 px-5 pb-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="text-caption-md text-secondary">신뢰도</p>
          <p className="flex items-end gap-1">
            <span className="text-h1 text-primary">{reliability.score}</span>
            <span className="pb-1 text-body-sm text-secondary">점</span>
          </p>
          <div className="h-1 w-full rounded-xs bg-gray-200">
            <div
              className={cn("h-1 rounded-xs", trustBar[tone])}
              style={{ width: `${Math.min(100, Math.max(0, reliability.score))}%` }}
            />
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="text-caption-md text-secondary">속도 (SOG)</p>
          <p className="flex items-end gap-1">
            <span className="text-h1 text-primary">{vessel.sog_kn.toFixed(1)}</span>
            <span className="pb-1 text-body-sm text-secondary">kn</span>
          </p>
        </div>
      </div>

      <dl className="flex flex-col border-t border-default px-5 py-1">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center gap-4 border-default py-2.5 not-last:border-b"
          >
            <dt className="text-body-sm whitespace-nowrap text-secondary">{row.label}</dt>
            <dd className="min-w-0 flex-1 truncate text-right text-label-md text-primary">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="flex gap-2 px-5 pt-3 pb-5">
        <Link
          href="/admin/optimization"
          className={buttonClassName({ variant: "primary", size: "sm", className: "flex-1" })}
        >
          JIT 권고 비교
        </Link>
        <Link
          href={`/admin/reliability?mmsi=${vessel.mmsi}`}
          className={buttonClassName({ variant: "outline", size: "sm" })}
        >
          상세 분석
        </Link>
      </div>
    </aside>
  );
}
