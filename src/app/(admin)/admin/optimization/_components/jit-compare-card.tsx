"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Button, Card, Chip, ConfirmDialog } from "@/shared/ui";
import { ApiError } from "@/shared/api/client";
import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";
import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import {
  ASSUMED_WEATHER,
  CO2_T_PER_FUEL_T,
  isJitEligible,
  liveVesselJitQueries,
  pickNearestVessel,
  realVesselQueries,
  type RealVessel,
} from "../_api/live-vessel-jit";
import { HoldToast } from "./hold-toast";
import { JitCompareTable, type JitCompareValues } from "./jit-compare-table";
import { PanelHeader } from "./panel-header";
import { VSR_LIMIT_KN } from "./vsr";

const UNKNOWN_NAME = "선명 미수신";

// enabled: false 일 때 queryOptions 타입을 맞추기 위한 자리값(실제 호출되지 않음)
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

function signed(value: number, digits = 1) {
  const fixed = Math.abs(value).toFixed(digits);
  return value > 0 ? `-${fixed}` : value < 0 ? `+${fixed}` : fixed;
}

function WeatherItem({ label, value, tone }: { label: string; value: string; tone?: "error" }) {
  return (
    <span className="flex items-start gap-1.5 text-caption-md whitespace-nowrap">
      <span className="text-tertiary">{label}</span>
      <span className={tone === "error" ? "text-error" : "text-primary"}>{value}</span>
    </span>
  );
}

export interface JitCompareCardProps {
  /** 입항 순서 표에서 고른 선박의 MMSI. null 이면 대기열 맨 앞 선박을 자동으로 고릅니다. */
  selectedMmsi?: number | null;
  onClearSelection?: () => void;
}

export function JitCompareCard({ selectedMmsi = null, onClearSelection }: JitCompareCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const vesselsQuery = useQuery(realVesselQueries.incheon());
  // 선명은 보조 정보라 실패해도 카드는 MMSI 로 보여 줍니다.
  const { data: ais } = useQuery(aisQueries.positions());
  const names = useMemo(() => (ais ? toShipNameMap(ais) : new Map<number, string>()), [ais]);

  const selectedVessel =
    selectedMmsi != null
      ? (vesselsQuery.data?.vessels.find((v) => v.mmsi === selectedMmsi) ?? null)
      : null;
  // 선택된 선박이 속도 부족 등으로 JIT 계산 조건을 못 채우면 거리·속도 기반 계산이 의미가
  // 없으므로 자동 선택으로 넘기지 않고 그대로 "계산할 수 없음"으로 보여 줍니다.
  const vessel =
    selectedMmsi != null
      ? selectedVessel && isJitEligible(selectedVessel)
        ? selectedVessel
        : null
      : vesselsQuery.data
        ? pickNearestVessel(vesselsQuery.data.vessels)
        : null;
  const vesselName = vessel ? (names.get(vessel.mmsi) ?? UNKNOWN_NAME) : null;

  const { data, isPending, error } = useQuery({
    ...liveVesselJitQueries.recommendation(vessel ?? PLACEHOLDER_VESSEL),
    enabled: vessel !== null,
  });

  const current: JitCompareValues | null =
    data && vessel && data.current_fuel_t !== null
      ? {
          speed: vessel.sog_kn.toFixed(1),
          arrival: formatTime(data.eta),
          wait: formatMinutes(data.current_wait_hours),
          fuel: `${data.current_fuel_t.toFixed(1)} t`,
          co2: `${(data.current_fuel_t * CO2_T_PER_FUEL_T).toFixed(1)} tCO₂`,
        }
      : null;

  const recommended: JitCompareValues | null =
    data && data.recommended_speed_kn !== null && data.recommended_fuel_t !== null
      ? {
          speed: data.recommended_speed_kn.toFixed(1),
          arrival: formatTime(data.target_eta),
          wait: formatMinutes(data.recommended_wait_hours),
          fuel: `${data.recommended_fuel_t.toFixed(1)} t`,
          co2: `${(data.recommended_fuel_t * CO2_T_PER_FUEL_T).toFixed(1)} tCO₂`,
        }
      : null;

  const waitSavedMinutes =
    data?.current_wait_hours != null && data.recommended_wait_hours != null
      ? Math.round((data.current_wait_hours - data.recommended_wait_hours) * 60)
      : null;

  const recommendedSpeed = data?.recommended_speed_kn ?? null;

  return (
    <Card variant="flat" className="w-91.5 shrink-0 gap-4">
      <PanelHeader
        title="JIT 권고 비교"
        aside={
          <div className="flex items-center gap-2">
            {selectedMmsi != null && onClearSelection && (
              <button
                type="button"
                onClick={onClearSelection}
                className="text-caption-md whitespace-nowrap text-brand hover:text-brand-pressed"
              >
                선택 해제
              </button>
            )}
            {vesselName && (
              <Chip variant="status" tone="dark">
                {vesselName}
              </Chip>
            )}
          </div>
        }
      />
      {vessel && (
        <p className="flex flex-wrap gap-x-2.5 text-caption-md text-tertiary">
          <span>MMSI {vessel.mmsi}</span>
          <span>항만까지 {vessel.distance_to_port_nm.toFixed(2)}nm</span>
          <span>Target ETA {data?.target_eta ? formatTime(data.target_eta) : "계산 중"}</span>
        </p>
      )}

      {vesselsQuery.isPending && <p className="text-body-sm text-secondary">선박 조회 중...</p>}
      {vesselsQuery.error && (
        <p className="text-body-sm text-error">
          {vesselsQuery.error instanceof ApiError
            ? vesselsQuery.error.message
            : "선박 목록을 불러오지 못했습니다"}
        </p>
      )}
      {vesselsQuery.data && selectedMmsi != null && !selectedVessel && (
        <CardMessage
          message={`선택한 선박(MMSI ${selectedMmsi}) 정보를 찾을 수 없어요`}
          onRetry={() => vesselsQuery.refetch()}
        />
      )}
      {vesselsQuery.data && selectedMmsi != null && selectedVessel && !vessel && (
        <CardMessage message="이 선박은 속도 정보가 부족해 JIT 권고를 계산할 수 없어요" />
      )}
      {vesselsQuery.data && selectedMmsi == null && !vessel && (
        <CardMessage
          message="JIT 권고를 계산할 실제 선박이 없어요"
          onRetry={() => vesselsQuery.refetch()}
        />
      )}

      {vessel && isPending && <p className="text-body-sm text-secondary">권고 계산 중...</p>}
      {vessel && error && (
        <p className="text-body-sm text-error">
          {error instanceof ApiError ? error.message : "권고 계산에 실패했습니다"}
        </p>
      )}
      {vessel && data && !(current && recommended) && (
        <p className="text-body-sm text-secondary">
          이 선박은 지금 조건으로는 권고를 계산할 수 없어요 (status: {data.status}
          {data.reason ? `: ${data.reason}` : ""})
        </p>
      )}

      {current && recommended && (
        <>
          <JitCompareTable current={current} recommended={recommended} />

          <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 whitespace-nowrap text-success">
            <p className="text-caption-md">절감 효과</p>
            {waitSavedMinutes !== null && (
              <p className="text-label-md">
                대기 {waitSavedMinutes >= 0 ? "-" : "+"}
                {Math.abs(waitSavedMinutes)}분
              </p>
            )}
            {data?.fuel_saved_t != null && (
              <p className="text-label-md">연료 {signed(data.fuel_saved_t)} t</p>
            )}
            {data?.co2_saved_t != null && (
              <p className="text-label-md">CO₂ {signed(data.co2_saved_t)} tCO₂</p>
            )}
          </div>
        </>
      )}

      <div className="flex w-full flex-col gap-2">
        <p className="text-caption-md text-secondary">반영된 기상 보정 조건</p>
        <div className="flex w-full flex-wrap gap-x-4 gap-y-1.5">
          <WeatherItem label="풍속" value={`${ASSUMED_WEATHER.windSpeedMps.toFixed(1)} m/s`} />
          <WeatherItem label="파고" value={`${ASSUMED_WEATHER.waveHeightM.toFixed(2)} m`} />
          <WeatherItem
            label="조류(항로방향)"
            value={`${ASSUMED_WEATHER.currentAlongTrackKn.toFixed(2)} kn`}
          />
          {data?.weather_speed_loss_fraction != null && (
            <WeatherItem
              label="출력 손실"
              value={`-${(data.weather_speed_loss_fraction * 100).toFixed(1)}%`}
              tone="error"
            />
          )}
        </div>
      </div>

      {recommendedSpeed !== null && (
        <div className="flex w-full items-center gap-2 whitespace-nowrap">
          <p className="text-body-sm text-secondary">VSR 저속해역</p>
          <span className="flex-1" />
          {recommendedSpeed <= VSR_LIMIT_KN ? (
            <Chip variant="status" tone="success">
              준수
            </Chip>
          ) : (
            <Chip variant="status" tone="error">
              초과
            </Chip>
          )}
          <p className="text-label-md text-primary">
            권고 {recommendedSpeed.toFixed(1)} kn {recommendedSpeed <= VSR_LIMIT_KN ? "≤" : ">"}{" "}
            {VSR_LIMIT_KN} kn
          </p>
        </div>
      )}

      <span className="min-h-4 flex-1" />

      <div className="flex w-full items-start gap-2">
        <Button variant="outline" size="sm">
          속도 조정
        </Button>
        <Button
          size="sm"
          className="flex-1"
          disabled={!recommended}
          onClick={() => setConfirmOpen(true)}
        >
          권고 승인·전송
        </Button>
      </div>

      <HoldToast />

      {confirmOpen && recommended && vessel && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40">
          <ConfirmDialog
            layout="compact"
            title={`${vesselName ?? `MMSI ${vessel.mmsi}`}에 권고를 전송할까요?`}
            description={[
              `권고 ${recommended.speed} kn`,
              `Target ETA ${recommended.arrival}`,
              `MMSI ${vessel.mmsi}`,
            ]}
            confirmLabel="전송"
            onCancel={() => setConfirmOpen(false)}
            onConfirm={() => setConfirmOpen(false)}
            className="w-105"
          />
        </div>
      )}
    </Card>
  );
}
