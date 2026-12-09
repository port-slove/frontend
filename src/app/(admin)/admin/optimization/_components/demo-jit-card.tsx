"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/shared/api/client";
import { demoJitApi, demoJitQueries, type DemoJitItem } from "@/shared/api/demo-jit";
import { Button, Card, CardDescription, CardTitle } from "@/shared/ui";
import { DemoArrivalDetails } from "@/shared/ui/demo-arrival-details";

const labels = {
  ready: "승인 가능",
  pending: "선장 응답 대기",
  accepted: "수용",
  rejected: "거절",
};

export function DemoJitCard({ item }: { item: DemoJitItem }) {
  const client = useQueryClient();
  const approve = useMutation({
    mutationFn: demoJitApi.approve,
    onSettled: () => client.invalidateQueries({ queryKey: demoJitQueries.list().queryKey }),
  });

  return (
    <Card variant="outlined" className="w-91.5 shrink-0 self-start">
      <CardTitle>{item.vessel_name} · 모의 JIT 권고</CardTitle>
      <CardDescription>합성 선박 시연 전용입니다. 실제 선박에는 전송하지 않습니다.</CardDescription>
      <DemoArrivalDetails item={item} />
      <Button
        size="md"
        disabled={item.status !== "ready" || approve.isPending}
        onClick={() => approve.mutate(item.mmsi)}
      >
        {approve.isPending
          ? "승인 중…"
          : item.status === "ready"
            ? "모의 권고 승인"
            : labels[item.status]}
      </Button>
      {approve.isError && (
        <p role="alert" className="text-body-sm text-error">
          {approve.error instanceof ApiError
            ? approve.error.message
            : "모의 권고 승인에 실패했습니다."}
        </p>
      )}
    </Card>
  );
}
