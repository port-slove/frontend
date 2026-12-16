"use client";

import { useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button, PageTitle } from "@/shared/ui";

import { formatKstTime } from "@/app/(admin)/admin/_lib/format";
import { arrivalOrderQueries } from "@/app/(admin)/admin/optimization/_api/arrival-order";
import { jitQueries } from "@/app/(admin)/admin/optimization/_api/jit";
import { realVesselQueries } from "@/app/(admin)/admin/optimization/_api/live-vessel-jit";
import { recommendationRecordQueries } from "@/app/(admin)/admin/optimization/_api/recommendation-record";

const OPTIMIZATION_KEYS = [
  jitQueries.all(),
  arrivalOrderQueries.all(),
  recommendationRecordQueries.all(),
  realVesselQueries.all(),
];

export function OptimizationTitle({ className }: { className?: string }) {
  const { data, isError } = useQuery(jitQueries.recommendation());
  let computed = "계산 중";
  if (data) computed = `계산 ${formatKstTime(data.computed_at)}`;
  else if (isError) computed = "계산 실패";
  return (
    <PageTitle
      title="입항 최적화"
      className={className}
      subtitle={["Target ETA 기준 JIT 권고", "기상 보정 반영", computed]}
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
      variant="tonal"
      size="sm"
      disabled={fetching > 0}
      onClick={() =>
        Promise.all(
          OPTIMIZATION_KEYS.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
        )
      }
    >
      {fetching > 0 ? "계산 중..." : "재최적화"}
    </Button>
  );
}
