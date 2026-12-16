"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/shared/api/client";
import { demoJitApi, demoJitQueries, type DemoJitItem } from "@/shared/api/demo-jit";
import { Button, Card, Chip } from "@/shared/ui";

import { JitCompareTable } from "./jit-compare-table";
import { PanelHeader } from "./panel-header";

const arrivalTime = new Intl.DateTimeFormat("ko-KR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Seoul",
});

const labels = {
  ready: "승인 가능",
  pending: "선장 응답 대기",
  accepted: "수용",
  rejected: "거절",
};

function savingsDelta(saved: number, digits: number) {
  return `${saved < 0 ? "+" : ""}${(-saved).toFixed(digits)}`;
}

export function DemoJitCard({ item }: { item: DemoJitItem }) {
  const client = useQueryClient();
  const approve = useMutation({
    mutationFn: demoJitApi.approve,
    onSettled: () => client.invalidateQueries({ queryKey: demoJitQueries.list().queryKey }),
  });
  const { jit } = item;
  function values(speed: number, eta: string, waitHours: number, fuel: number) {
    return {
      speed: speed.toFixed(1),
      arrival: arrivalTime.format(new Date(eta)),
      wait: `${Math.round(waitHours * 60)}분`,
      fuel: `${fuel.toFixed(1)} t`,
      co2: `${(fuel * jit.inputs.co2_t_per_fuel_t).toFixed(1)} tCO₂`,
    };
  }

  return (
    <Card variant="flat" className="w-91.5 shrink-0 gap-4 self-start">
      <PanelHeader
        title="JIT 권고 비교"
        aside={
          <Chip variant="status" tone="dark">
            {item.vessel_name}
          </Chip>
        }
      />
      <p className="flex flex-wrap gap-x-2.5 text-caption-md text-tertiary">
        <span>MMSI {item.mmsi}</span>
        <span>상태: {labels[item.status]}</span>
      </p>
      <JitCompareTable
        current={values(item.sog_kn, jit.eta, jit.current_wait_hours, jit.current_fuel_t)}
        recommended={values(
          jit.recommended_speed_kn,
          jit.target_eta,
          jit.recommended_wait_hours,
          jit.recommended_fuel_t,
        )}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-success">
        <p className="text-caption-md">절감 효과</p>
        <p className="text-label-md">
          대기{" "}
          {savingsDelta(Math.round((jit.current_wait_hours - jit.recommended_wait_hours) * 60), 0)}
          분
        </p>
        <p className="text-label-md">연료 {savingsDelta(jit.fuel_saved_t, 1)} t</p>
        <p className="text-label-md">CO₂ {savingsDelta(jit.co2_saved_t, 1)} tCO₂</p>
      </div>
      <p className="text-caption-md text-tertiary">
        합성 선박 시연 전용입니다. 실제 선박에는 전송하지 않습니다.
      </p>
      <Button
        size="sm"
        disabled={item.status !== "ready" || approve.isPending}
        onClick={() => approve.mutate(item.mmsi)}
      >
        {approve.isPending ? "전송 중..." : "권고 승인·전송"}
      </Button>
      {approve.isError && (
        <p role="alert" className="text-body-sm text-error">
          {approve.error instanceof ApiError
            ? approve.error.message
            : "권고 승인·전송에 실패했습니다."}
        </p>
      )}
    </Card>
  );
}
