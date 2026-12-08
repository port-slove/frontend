import type { MarineResponse } from "@/app/(admin)/admin/_api/marine";
import type { MvpKpis, MvpVessel } from "@/app/(admin)/admin/_api/mvp";
import {
  EMPTY_VALUE as EMPTY,
  formatKstTime,
  formatKstTimeFrom,
} from "@/app/(admin)/admin/_lib/format";
import { MAP_STATE_LABELS } from "@/app/(admin)/admin/_lib/reliability";
import { aiSummary, type ReviewItem, ruleSummary } from "@/app/(admin)/admin/_lib/review";
import type { DashboardAlert, DashboardKpi, SeaState, VesselMapPoint } from "./types";

function formatHours(hours: number) {
  const total = Math.round(hours * 60);
  return `${Math.floor(total / 60)}h ${total % 60}m`;
}

// 백엔드 ARRIVAL_RADIUS_NM
const ARRIVAL_RADIUS_NM = 30;

export function toDashboardKpis(kpis: MvpKpis, aiAlertCount: number | null): DashboardKpi[] {
  return [
    {
      id: "approaching",
      label: "접근 선박",
      value: String(kpis.approaching_vessel_count),
      unit: "척",
      sub: `항만 ${ARRIVAL_RADIUS_NM}해리 이내`,
    },
    {
      id: "anchored",
      label: "묘박 대기",
      value: String(kpis.stationary_approaching_count),
      unit: "척",
      sub:
        kpis.average_wait_hours_current === null
          ? "평균 대기 산출 전"
          : `평균 대기 ${formatHours(kpis.average_wait_hours_current)}`,
    },
    {
      id: "acceptance",
      label: "권고 수용률",
      value: kpis.acceptance_rate === null ? EMPTY : String(Math.round(kpis.acceptance_rate)),
      unit: kpis.acceptance_rate === null ? undefined : "%",
      sub:
        kpis.advised_count === null
          ? "권고 전송 전"
          : `권고 ${kpis.advised_count}건, 보류 ${kpis.held_count ?? 0}건`,
    },
    {
      id: "fuel",
      label: "절감 연료",
      value: kpis.fuel_saved_t === null ? EMPTY : kpis.fuel_saved_t.toFixed(1),
      unit: kpis.fuel_saved_t === null ? undefined : "t",
      sub:
        kpis.co2_saved_tco2 === null
          ? "권고 실행 전"
          : `CO₂ ${kpis.co2_saved_tco2.toFixed(1)} tCO₂ 감축`,
    },
    {
      id: "attention",
      label: "확인 필요",
      value: String(kpis.alert_count),
      unit: "건",
      sub:
        aiAlertCount === null
          ? "신뢰도 40점 미만 또는 항적 이상"
          : `신뢰도 40점 미만, AI 경고 ${aiAlertCount}척은 별도`,
      alert: kpis.alert_count > 0 || (aiAlertCount ?? 0) > 0,
    },
  ];
}

export interface MapBounds {
  north: number;
  south: number;
  west: number;
  east: number;
}

export function toMapPoints(vessels: MvpVessel[], bounds?: MapBounds): VesselMapPoint[] {
  return vessels.flatMap((vessel) => {
    const { latitude, longitude } = vessel.position;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return [];
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return [];
    if (
      bounds &&
      (latitude < bounds.south ||
        latitude > bounds.north ||
        longitude < bounds.west ||
        longitude > bounds.east)
    ) {
      return [];
    }
    return [
      {
        id: String(vessel.mmsi),
        status: MAP_STATE_LABELS[vessel.map_state],
        latitude,
        longitude,
        sogKn: vessel.sog_kn,
        cogDeg: vessel.cog_deg,
      },
    ];
  });
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

function toCompass(deg: number) {
  return COMPASS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

export function toSeaState(marine: MarineResponse): SeaState | null {
  const obs = marine.observation;
  if (marine.status !== "available" || obs === null) return null;

  const wind =
    obs.wind_direction_deg === null || obs.wind_speed_mps === null
      ? EMPTY
      : `${toCompass(obs.wind_direction_deg)} ${Math.round(obs.wind_direction_deg)}°  ${obs.wind_speed_mps} m/s`;
  const wave =
    obs.significant_wave_height_m === null ? EMPTY : `${obs.significant_wave_height_m} m`;

  return {
    source: ["기상청", `${formatKstTime(obs.observed_at)} 관측`],
    rows: [
      { label: "풍향/풍속", value: wind },
      { label: "유의파고", value: wave },
    ],
  };
}

export function toDashboardAlert(item: ReviewItem, referenceIso?: string): DashboardAlert {
  return {
    id: String(item.mmsi),
    href: `/admin/reliability?mmsi=${item.mmsi}`,
    severity: item.severity,
    title: item.rule ? ruleSummary(item.rule) : item.ai ? aiSummary(item.ai) : "확인 필요",
    vesselName: item.name,
    mmsi: `MMSI ${item.mmsi}`,
    score: item.rule?.score,
    time: formatKstTimeFrom(item.latestAt, referenceIso),
  };
}
