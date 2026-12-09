"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { ApiError } from "@/shared/api/client";
import { demoJitApi, demoJitQueries } from "@/shared/api/demo-jit";
import { Button, Card, CardDescription, CardTitle } from "@/shared/ui";
import { DemoArrivalDetails } from "@/shared/ui/demo-arrival-details";

const labels = { ready: "승인 가능", pending: "선장 응답 대기", accepted: "수용", rejected: "거절" };

export function DemoJitCard() {
  const client = useQueryClient();
  const list = useQuery({ ...demoJitQueries.list(), refetchInterval: (q) => q.state.data?.items?.length ? 10_000 : false });
  const [selection, setSelection] = useState<number>();
  const approve = useMutation({
    mutationFn: demoJitApi.approve,
    onSettled: () => client.invalidateQueries({ queryKey: demoJitQueries.list().queryKey }),
  });
  const items = list.data?.items;
  if (!items?.length || list.isError) return null;
  const item = items.find((row) => row.mmsi === selection) ?? items[0];

  return (
    <Card variant="outlined">
      <CardTitle>모의 입항 권고</CardTitle>
      <CardDescription>합성 선박 시연 전용입니다. 실제 선박에는 전송하지 않습니다.</CardDescription>
      <label className="flex flex-col gap-1 text-label-md text-primary">
        모의 선박 선택
        <select
          className="rounded-md border border-default bg-surface p-2"
          value={item.mmsi}
          disabled={approve.isPending}
          onChange={(e) => { setSelection(Number(e.target.value)); approve.reset(); }}
        >
          {items.map((row) => (
            <option key={row.mmsi} value={row.mmsi}>
              {row.vessel_name} · {row.mmsi} · {labels[row.status]}
            </option>
          ))}
        </select>
      </label>
      <DemoArrivalDetails item={item} />
      <Button size="md" disabled={item.status !== "ready" || approve.isPending} onClick={() => approve.mutate(item.mmsi)}>
        {approve.isPending ? "승인 중…" : item.status === "ready" ? "모의 권고 승인" : labels[item.status]}
      </Button>
      {approve.isError && <p role="alert" className="text-body-sm text-error">{approve.error instanceof ApiError ? approve.error.message : "모의 권고 승인에 실패했습니다."}</p>}
    </Card>
  );
}
