"use client";

import { useQuery } from "@tanstack/react-query";

import { Card, Chip } from "@/shared/ui";
import { ApiError } from "@/shared/api/client";
import {
  liveVesselJitQueries,
  pickDemoVessel,
  realVesselQueries,
  type RealVessel,
} from "@/app/(admin)/admin/optimization/_api/live-vessel-jit";
import { JitCompareTable } from "./jit-compare-table";
import { PanelHeader } from "./panel-header";

const PLACEHOLDER_VESSEL: RealVessel = {
  mmsi: 0,
  port_code: "incheon",
  source_mode: "live",
  position: { latitude: 0, longitude: 0 },
  sog_kn: 0,
  cog_deg: 0,
  received_at_utc: new Date(0).toISOString(),
  freshness: "stale",
  distance_to_port_nm: 0,
  map_state: "stationary",
  reliability: {
    score: 0,
    status: "unknown",
    anomaly: false,
    reasons: [],
    observation_count: 0,
    rule_version: "n/a",
  },
};

function formatTime(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Seoul",
  }).format(new Date(iso));
}

function formatMinutes(hours: number | null) {
  if (hours === null) return "—";
  return `${Math.round(hours * 60)}분`;
}

export function LiveVesselDemoCard() {
  const vesselsQuery = useQuery(realVesselQueries.incheon());
  const vessel = vesselsQuery.data ? pickDemoVessel(vesselsQuery.data.vessels) : null;

  const jitQuery = useQuery({
    ...liveVesselJitQueries.recommendation(vessel ?? PLACEHOLDER_VESSEL),
    enabled: vessel !== null,
  });

  return (
    <Card variant="flat" className="gap-4">
      <PanelHeader
        title="실시간 선박 예시"
        meta="인천항"
        aside={
          <Chip variant="status" tone="brand">
            인천항 실제 AIS
          </Chip>
        }
      />
      <p className="text-caption-md text-tertiary">
        입항 순서·JIT 비교는 데모 시나리오를 쓰지만, 이 카드만 실제 `/v1/mvp/vessels`에서 지금 운항
        중인 실제 선박 하나를 골라 그 선박의 실제 거리·속도로 JIT을 계산합니다.
      </p>

      {vesselsQuery.isPending && <p className="text-body-sm text-secondary">선박 조회 중...</p>}
      {vesselsQuery.error && (
        <p className="text-body-sm text-error">
          {vesselsQuery.error instanceof ApiError
            ? vesselsQuery.error.message
            : "선박 목록을 불러오지 못했습니다"}
        </p>
      )}
      {vesselsQuery.data && !vessel && (
        <p className="text-body-sm text-secondary">
          운항 중이고 최근 관측이 있으며 3kn 이상인 선박이 없어요.
        </p>
      )}

      {vessel && (
        <>
          <p className="flex flex-wrap gap-x-2.5 text-body-sm text-secondary">
            <span>MMSI {vessel.mmsi}</span>
            <span>항만까지 {vessel.distance_to_port_nm.toFixed(2)}nm</span>
            <span>현재 속도 {vessel.sog_kn.toFixed(1)}kn</span>
            <span>신뢰도 {vessel.reliability.score}점</span>
          </p>

          {jitQuery.isPending && <p className="text-body-sm text-secondary">권고 계산 중...</p>}
          {jitQuery.error && (
            <p className="text-body-sm text-error">
              {jitQuery.error instanceof ApiError
                ? jitQuery.error.message
                : "권고 계산에 실패했습니다"}
            </p>
          )}

          {jitQuery.data &&
            (jitQuery.data.current_fuel_t != null && jitQuery.data.recommended_speed_kn != null ? (
              <JitCompareTable
                className="max-w-180"
                current={{
                  speed: vessel.sog_kn.toFixed(1),
                  arrival: formatTime(jitQuery.data.eta),
                  wait: formatMinutes(jitQuery.data.current_wait_hours),
                  fuel: `${jitQuery.data.current_fuel_t.toFixed(1)} t`,
                  co2: `${(jitQuery.data.current_fuel_t * 3.114).toFixed(1)} tCO₂`,
                }}
                recommended={{
                  speed: jitQuery.data.recommended_speed_kn.toFixed(1),
                  arrival: formatTime(jitQuery.data.target_eta),
                  wait: formatMinutes(jitQuery.data.recommended_wait_hours),
                  fuel: `${(jitQuery.data.recommended_fuel_t ?? 0).toFixed(1)} t`,
                  co2: `${((jitQuery.data.recommended_fuel_t ?? 0) * 3.114).toFixed(1)} tCO₂`,
                }}
              />
            ) : (
              <p className="text-body-sm text-secondary">
                이 선박은 지금 조건으로는 권고를 계산할 수 없어요 (status: {jitQuery.data.status}
                {jitQuery.data.reason ? `: ${jitQuery.data.reason}` : ""})
              </p>
            ))}
        </>
      )}
    </Card>
  );
}
