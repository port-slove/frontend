"use client";

import { useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button, PageTitle, RefreshIcon } from "@/shared/ui";

import { formatKstTime } from "@/app/(admin)/admin/_lib/format";
import { arrivalOrderQueries } from "../_api/arrival-order";
import { jitQueries } from "../_api/jit";
import { realVesselQueries } from "../_api/live-vessel-jit";
import { recommendationRecordQueries } from "../_api/recommendation-record";

const OPTIMIZATION_KEYS = [
  jitQueries.all(),
  arrivalOrderQueries.all(),
  recommendationRecordQueries.all(),
  realVesselQueries.all(),
];

export function OptimizationTitle() {
  const { data, isError } = useQuery(jitQueries.recommendation());
  let computed = "계산 중";
  if (data) computed = `계산 ${formatKstTime(data.computed_at)}`;
  else if (isError) computed = "계산 실패";
  return (
    <PageTitle
      title="입항 최적화"
      subtitle={`Target ETA 기준 JIT 권고 · 기상 보정 반영 · ${computed}`}
    />
  );
}

export function ReoptimizeButton() {
  const queryClient = useQueryClient();
  const fetching = useIsFetching({
    predicate: (query) => OPTIMIZATION_KEYS.some((key) => query.queryKey[0] === key[0]),
  });

  return (
    <Button
      variant="ghost"
      className="h-10 px-5 text-label-md text-secondary"
      disabled={fetching > 0}
      onClick={() =>
        Promise.all(
          OPTIMIZATION_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
        )
      }
    >
      {fetching > 0 ? "계산 중..." : "재최적화"}
      <RefreshIcon />
    </Button>
  );
}
