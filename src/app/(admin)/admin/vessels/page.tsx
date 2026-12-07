import { Suspense } from "react";

import { PageTitle } from "@/shared/ui";

import { VesselMonitor } from "./_components/vessel-monitor";

export default function Page() {
  return (
    <Suspense fallback={<PageTitle title="선박 모니터링" subtitle="불러오는 중" />}>
      <VesselMonitor />
    </Suspense>
  );
}
