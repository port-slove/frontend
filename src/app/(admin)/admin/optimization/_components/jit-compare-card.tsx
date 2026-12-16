"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  AlertIcon,
  Button,
  Card,
  CheckIcon,
  Chip,
  CloseIcon,
  ConfirmDialog,
  Toast,
  ToastStack,
  WarningIcon,
} from "@/shared/ui";
import { ApiError } from "@/shared/api/client";
import { opsApi, opsQueries } from "@/shared/api/ops";
import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";
import { ADMIN_PORT } from "@/app/(admin)/admin/_api/mvp";
import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import {
  jitRecommendationQueries,
  type JitRecommendationItem,
} from "@/app/(admin)/admin/optimization/_api/jit-recommendations";
import { HoldToast } from "./hold-toast";
import { JitCompareTable, type JitCompareValues } from "./jit-compare-table";
import { PanelHeader } from "./panel-header";
import { VSR_LIMIT_KN } from "./vsr";

const UNKNOWN_NAME = "선명 미수신";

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

// 로그인/권한 문제가 아니라 "검증된 AIS 위치가 없어 전송을 보류"하는 상태라, 오류가
// 아니라 경고(held)로 구분해서 보여 줍니다.
const HELD_DISPATCH_CODES: Record<string, string> = {
  VERIFIED_POSITION_REQUIRED: "위치 미검증으로 전송 보류",
  FRESH_POSITION_REQUIRED: "최근 위치 정보가 없어 전송 보류",
};

export function JitCompareCard({ selectedMmsi = null, onClearSelection }: JitCompareCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sendResult, setSendResult] = useState<{
    tone: "info" | "warning" | "error";
    title: string;
    message: string;
  } | null>(null);
  const queryClient = useQueryClient();

  // 적격 선박 목록 + 선박별 JIT 계산 결과를 한 번에 받아옵니다(거리순 정렬).
  const recommendationsQuery = useQuery(jitRecommendationQueries.list());
  // 선명은 보조 정보라 실패해도 카드는 MMSI 로 보여 줍니다.
  const { data: ais } = useQuery(aisQueries.positions());
  const names = useMemo(() => (ais ? toShipNameMap(ais) : new Map<number, string>()), [ais]);

  const items = recommendationsQuery.data?.items ?? [];
  const selectedItem: JitRecommendationItem | null =
    selectedMmsi != null ? (items.find((i) => i.mmsi === selectedMmsi) ?? null) : null;
  // 선택된 선박이 적격 목록(항해 중 + 최근 관측 + 3kn 이상)에 없으면 자동 선택으로
  // 넘기지 않고 그대로 "계산할 수 없음"으로 보여 줍니다.
  const item: JitRecommendationItem | null =
    selectedMmsi != null ? selectedItem : (items[0] ?? null);

  const vesselName = item ? (names.get(item.mmsi) ?? UNKNOWN_NAME) : null;
  const jit = item?.jit ?? null;
  const effectiveStatus = jit?.status ?? item?.status ?? null;
  const effectiveReason = jit?.reason ?? item?.reason ?? null;

  const current: JitCompareValues | null =
    jit && item && jit.current_fuel_t !== null
      ? {
          speed: item.sog_kn.toFixed(1),
          arrival: formatTime(jit.eta),
          wait: formatMinutes(jit.current_wait_hours),
          fuel: `${jit.current_fuel_t.toFixed(1)} t`,
          co2: `${(jit.current_fuel_t * jit.inputs.co2_t_per_fuel_t).toFixed(1)} tCO₂`,
        }
      : null;

  const recommended: JitCompareValues | null =
    jit && jit.recommended_speed_kn !== null && jit.recommended_fuel_t !== null
      ? {
          speed: jit.recommended_speed_kn.toFixed(1),
          arrival: formatTime(jit.target_eta),
          wait: formatMinutes(jit.recommended_wait_hours),
          fuel: `${jit.recommended_fuel_t.toFixed(1)} t`,
          co2: `${(jit.recommended_fuel_t * jit.inputs.co2_t_per_fuel_t).toFixed(1)} tCO₂`,
        }
      : null;

  const waitSavedMinutes =
    jit?.current_wait_hours != null && jit.recommended_wait_hours != null
      ? Math.round((jit.current_wait_hours - jit.recommended_wait_hours) * 60)
      : null;

  const recommendedSpeed = jit?.recommended_speed_kn ?? null;

  const dispatchMutation = useMutation({
    mutationFn: opsApi.dispatchRecommendation,
    onSuccess: () => {
      setConfirmOpen(false);
      setSendResult({
        tone: "info",
        title: "전송 완료",
        message: "선장에게 속도 권고를 전송했어요",
      });
      queryClient.invalidateQueries({ queryKey: opsQueries.all() });
    },
    onError: (dispatchError) => {
      setConfirmOpen(false);
      const heldMessage =
        dispatchError instanceof ApiError && dispatchError.code
          ? HELD_DISPATCH_CODES[dispatchError.code]
          : undefined;
      if (heldMessage) {
        setSendResult({ tone: "warning", title: "전송 보류", message: heldMessage });
        return;
      }
      setSendResult({
        tone: "error",
        title: "전송 실패",
        message: dispatchError instanceof ApiError ? dispatchError.message : "전송에 실패했어요",
      });
    },
  });

  function handleSend() {
    if (dispatchMutation.isPending) return;
    if (!item || !jit || jit.recommended_speed_kn === null || !jit.eta || !jit.target_eta) return;
    dispatchMutation.mutate({
      request_id: crypto.randomUUID(),
      source_mode: "live",
      port: ADMIN_PORT,
      mmsi: item.mmsi,
      // "선명 미수신" 같은 화면용 대체 텍스트는 실제 선명이 아니므로 그대로 보내지 않습니다.
      vessel_name: names.get(item.mmsi) ?? null,
      berth: null,
      current_speed_kn: item.sog_kn,
      recommended_speed_kn: jit.recommended_speed_kn,
      eta: jit.eta,
      target_eta: jit.target_eta,
      distance_nm: item.distance_to_port_nm,
      fuel_saved_t: jit.fuel_saved_t ?? 0,
      co2_saved_t: jit.co2_saved_t ?? 0,
    });
  }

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
      {item && (
        <p className="flex flex-wrap gap-x-2.5 text-caption-md text-tertiary">
          <span>MMSI {item.mmsi}</span>
          <span>항만까지 {item.distance_to_port_nm.toFixed(2)}nm</span>
          <span>Target ETA {item.target_eta ? formatTime(item.target_eta) : "계산 중"}</span>
        </p>
      )}

      {recommendationsQuery.isPending && (
        <p className="text-body-sm text-secondary">선박 조회 중...</p>
      )}
      {recommendationsQuery.error && (
        <p className="text-body-sm text-error">
          {recommendationsQuery.error instanceof ApiError
            ? recommendationsQuery.error.message
            : "선박 목록을 불러오지 못했습니다"}
        </p>
      )}
      {recommendationsQuery.data && selectedMmsi != null && !selectedItem && (
        <CardMessage
          message={`선택한 선박(MMSI ${selectedMmsi})은 항해 중이 아니거나 속도가 부족해 JIT 권고를 계산할 수 없어요`}
          onRetry={() => recommendationsQuery.refetch()}
        />
      )}
      {recommendationsQuery.data && selectedMmsi == null && !item && (
        <CardMessage
          message="JIT 권고를 계산할 실제 선박이 없어요"
          onRetry={() => recommendationsQuery.refetch()}
        />
      )}
      {item && !(current && recommended) && (
        <div className="flex items-start gap-3 rounded-xl bg-surface-muted p-4">
          <AlertIcon className="mt-0.5 shrink-0 text-tertiary" />
          <div className="flex flex-col gap-1">
            <p className="text-label-md text-primary">지금 조건으로는 권고를 계산할 수 없어요</p>
            <p className="text-body-sm text-secondary">
              status: {effectiveStatus}
              {effectiveReason ? `: ${effectiveReason}` : ""}
            </p>
          </div>
        </div>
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
            {jit?.fuel_saved_t != null && (
              <p className="text-label-md">연료 {signed(jit.fuel_saved_t)} t</p>
            )}
            {jit?.co2_saved_t != null && (
              <p className="text-label-md">CO₂ {signed(jit.co2_saved_t)} tCO₂</p>
            )}
          </div>
        </>
      )}

      <div className="flex w-full flex-col gap-2">
        <p className="text-caption-md text-secondary">반영된 기상 보정 조건</p>
        <div className="flex w-full flex-wrap gap-x-4 gap-y-1.5">
          {jit && (
            <>
              <WeatherItem label="풍속" value={`${jit.inputs.wind_speed_mps.toFixed(1)} m/s`} />
              <WeatherItem label="파고" value={`${jit.inputs.wave_height_m.toFixed(2)} m`} />
              <WeatherItem
                label="조류(항로방향)"
                value={`${jit.inputs.current_along_track_kn.toFixed(2)} kn`}
              />
            </>
          )}
          {jit?.weather_speed_loss_fraction != null && (
            <WeatherItem
              label="출력 손실"
              value={`-${(jit.weather_speed_loss_fraction * 100).toFixed(1)}%`}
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
          disabled={!recommended || dispatchMutation.isPending}
          onClick={() => {
            setSendResult(null);
            setConfirmOpen(true);
          }}
        >
          {dispatchMutation.isPending ? "전송 중..." : "권고 승인·전송"}
        </Button>
      </div>

      <HoldToast />

      {sendResult && (
        <ToastStack>
          <Toast
            variant="plain"
            tone={sendResult.tone}
            icon={
              sendResult.tone === "info" ? (
                <CheckIcon />
              ) : sendResult.tone === "warning" ? (
                <WarningIcon />
              ) : (
                <AlertIcon />
              )
            }
            closeIcon={<CloseIcon />}
            title={sendResult.title}
            description={sendResult.message}
            time="방금"
            onClose={() => setSendResult(null)}
          />
        </ToastStack>
      )}

      {confirmOpen && recommended && item && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40">
          <ConfirmDialog
            layout="compact"
            title={`${vesselName ?? `MMSI ${item.mmsi}`}에 권고를 전송할까요?`}
            description={[
              `권고 ${recommended.speed} kn`,
              `Target ETA ${recommended.arrival}`,
              `MMSI ${item.mmsi}`,
            ]}
            confirmLabel={dispatchMutation.isPending ? "전송 중..." : "전송"}
            onCancel={() => setConfirmOpen(false)}
            onConfirm={handleSend}
            className="w-105"
          />
        </div>
      )}
    </Card>
  );
}
