"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { demoJitQueries } from "@/shared/api/demo-jit";

import { DemoJitCard } from "./demo-jit-card";
import { JitCompareCard } from "./jit-compare-card";
import { OptimizationQueueCard } from "./optimization-queue-card";
import { TrackingCard } from "./tracking-card";

// 입항 순서 표에서 선박을 선택하면 그 선박의 JIT 권고 비교를 보여줍니다.
// 선택이 없으면 JitCompareCard가 자체적으로 대기열 맨 앞 선박을 고릅니다.
export function OptimizationWorkspace() {
  const [selectedMmsi, setSelectedMmsi] = useState<number | null>(null);
  const [demoSelected, setDemoSelected] = useState(false);
  const demo = useQuery({
    ...demoJitQueries.list(),
    refetchInterval: (q) => (q.state.data?.items.length ? 10_000 : false),
  });
  const demoItems = demo.data?.items ?? [];
  const selectedDemo = demoItems.find((row) => row.mmsi === selectedMmsi);

  return (
    <div className="flex items-stretch gap-5">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <OptimizationQueueCard
          demoItems={demoItems}
          demoSelected={demoSelected}
          selectedMmsi={selectedMmsi}
          onSelectMmsi={(mmsi, isDemo) => {
            setSelectedMmsi(mmsi);
            setDemoSelected(isDemo);
          }}
        />
        <TrackingCard />
      </div>
      {demoSelected ? (
        selectedDemo && <DemoJitCard key={selectedDemo.mmsi} item={selectedDemo} />
      ) : (
        <JitCompareCard
          selectedMmsi={selectedMmsi}
          onClearSelection={() => setSelectedMmsi(null)}
        />
      )}
    </div>
  );
}
